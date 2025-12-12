import os
from flask import Flask, render_template, request, jsonify
from pyzbar.pyzbar import decode
from PIL import Image
import io

app = Flask(__name__)

class ReverseProxyPrefixFix:
    def __init__(self, app, prefix=''):
        self.app = app
        self.prefix = prefix

    def __call__(self, environ, start_response):
        if self.prefix:
            environ['SCRIPT_NAME'] = self.prefix
            path_info = environ.get('PATH_INFO', '')
            if path_info.startswith(self.prefix):
                environ['PATH_INFO'] = path_info[len(self.prefix):]
        return self.app(environ, start_response)

url_prefix = os.environ.get('URL_PREFIX', '')
if url_prefix:
    app.wsgi_app = ReverseProxyPrefixFix(app.wsgi_app, url_prefix)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/scan', methods=['POST'])
def scan_qr():
    if 'file' not in request.files:
        return jsonify({'error': 'No file uploaded'}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400

    try:
        image = Image.open(io.BytesIO(file.read()))
        decoded_objects = decode(image)
        
        if not decoded_objects:
            return jsonify({'success': False, 'message': 'No QR code found in the image.'})

        qr_data = decoded_objects[0].data.decode('utf-8')
        qr_type = decoded_objects[0].type

        return jsonify({
            'success': True, 
            'content': qr_data, 
            'type': qr_type
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)