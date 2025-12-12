document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const uploadPrompt = document.getElementById('upload-prompt');
    const previewContainer = document.getElementById('preview-container');
    const imagePreview = document.getElementById('image-preview');
    const removeBtn = document.getElementById('remove-btn');
    const scanBtn = document.getElementById('scan-btn');
    const resultArea = document.getElementById('result-area');
    const resultText = document.getElementById('result-text');
    const errorMsg = document.getElementById('error-msg');
    const copyBtn = document.getElementById('copy-btn');
    const pasteBtn = document.getElementById('paste-btn');

    let currentFile = null;

    dropZone.addEventListener('click', (e) => {
        if (e.target !== removeBtn && !removeBtn.contains(e.target) && 
            e.target !== pasteBtn && !pasteBtn.contains(e.target)) {
            fileInput.click();
        }
    });

    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFile(e.target.files[0]);
        }
    });

    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('border-blue-500', 'dark:border-blue-400');
    });

    dropZone.addEventListener('dragleave', (e) => {
        e.preventDefault();
        dropZone.classList.remove('border-blue-500', 'dark:border-blue-400');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('border-blue-500', 'dark:border-blue-400');
        if (e.dataTransfer.files.length > 0) {
            handleFile(e.dataTransfer.files[0]);
        }
    });

    document.addEventListener('paste', (e) => {
        const items = (e.clipboardData || e.originalEvent.clipboardData).items;
        for (const item of items) {
            if (item.kind === 'file' && item.type.startsWith('image/')) {
                const file = item.getAsFile();
                handleFile(file);
                break;
            }
        }
    });

    pasteBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        try {
            const clipboardItems = await navigator.clipboard.read();
            for (const item of clipboardItems) {
                const imageType = item.types.find(type => type.startsWith('image/'));
                if (imageType) {
                    const blob = await item.getType(imageType);
                    const file = new File([blob], "pasted-image.png", { type: imageType });
                    handleFile(file);
                    return;
                }
            }
            showError("No image found in clipboard.");
        } catch (err) {
            console.error(err);
            showError("Unable to access clipboard. Please try using Ctrl+V.");
        }
    });

    removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        resetUI();
    });

    function handleFile(file) {
        if (!file.type.startsWith('image/')) {
            showError("Please upload a valid image file.");
            return;
        }

        currentFile = file;
        const reader = new FileReader();
        reader.onload = (e) => {
            imagePreview.src = e.target.result;
            uploadPrompt.classList.add('hidden');
            previewContainer.classList.remove('hidden');
            resetResults();
        };
        reader.readAsDataURL(file);
    }

    function resetUI() {
        currentFile = null;
        fileInput.value = '';
        previewContainer.classList.add('hidden');
        uploadPrompt.classList.remove('hidden');
        resetResults();
    }

    function resetResults() {
        resultArea.classList.add('hidden');
        errorMsg.classList.add('hidden');
        resultText.textContent = '';
    }

    function showError(msg) {
        errorMsg.textContent = msg;
        errorMsg.classList.remove('hidden');
    }

    scanBtn.addEventListener('click', async () => {
        if (!currentFile) return;

        scanBtn.disabled = true;
        scanBtn.textContent = 'Scanning...';
        resetResults();

        const formData = new FormData();
        formData.append('file', currentFile);

        const apiUrl = scanBtn.getAttribute('data-api-url'); 

        try {
            const response = await fetch(apiUrl, {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                resultText.textContent = data.content;
                resultArea.classList.remove('hidden');
            } else {
                showError(data.message || 'Could not decode QR code.');
            }
        } catch (err) {
            showError('An error occurred while communicating with the server.');
        } finally {
            scanBtn.disabled = false;
            scanBtn.textContent = 'Scan Image';
        }
    });

    copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(resultText.textContent);
        const originalText = copyBtn.innerHTML;
        copyBtn.innerHTML = '<i class="fas fa-check mr-1"></i> Copied!';
        setTimeout(() => {
            copyBtn.innerHTML = originalText;
        }, 2000);
    });
});