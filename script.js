class QRCodeGenerator {
    constructor() {
        this.textInput = document.getElementById('textInput');
        this.qrSize = document.getElementById('qrSize');
        this.generateBtn = document.getElementById('generateBtn');
        this.resultSection = document.getElementById('resultSection');
        this.qrCanvas = document.getElementById('qrCanvas');
        this.downloadBtn = document.getElementById('downloadBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.errorMessage = document.getElementById('errorMessage');

        this.initializeEventListeners();
    }

    initializeEventListeners() {
        this.generateBtn.addEventListener('click', () => this.generateQRCode());
        this.downloadBtn.addEventListener('click', () => this.downloadQRCode());
        this.clearBtn.addEventListener('click', () => this.clearResult());

        this.textInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
                this.generateQRCode();
            }
        });

        this.textInput.addEventListener('input', () => {
            this.hideError();
        });
    }

    validateInput(text) {
        if (!text || text.trim().length === 0) {
            return { isValid: false, message: '请输入要生成二维码的内容' };
        }

        if (text.trim().length > 1000) {
            return { isValid: false, message: '输入内容过长，请控制在1000字符以内' };
        }

        return { isValid: true };
    }

    showError(message) {
        this.errorMessage.textContent = message;
        this.errorMessage.classList.add('show');
        setTimeout(() => this.hideError(), 5000);
    }

    hideError() {
        this.errorMessage.classList.remove('show');
    }

    generateQRCode() {
        const text = this.textInput.value.trim();
        const size = parseInt(this.qrSize.value);

        const validation = this.validateInput(text);
        if (!validation.isValid) {
            this.showError(validation.message);
            return;
        }

        try {
            this.generateBtn.disabled = true;
            this.generateBtn.textContent = '生成中...';

            if (typeof QRCode === 'undefined') {
                throw new Error('二维码生成器未加载');
            }

            // Clear previous QR code
            this.qrCanvas.innerHTML = '';

            // Create new QR code instance
            const qrCode = new QRCode(this.qrCanvas, {
                text: text,
                width: size,
                height: size,
                colorDark: "#000000",
                colorLight: "#ffffff",
                correctLevel: QRCode.CorrectLevel.H
            });

            this.resultSection.style.display = 'block';
            this.hideError();

            setTimeout(() => {
                this.resultSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'nearest'
                });
            }, 100);

        } catch (error) {
            console.error('生成二维码失败:', error);
            this.showError('生成二维码失败，请检查输入内容后重试');
        } finally {
            this.generateBtn.disabled = false;
            this.generateBtn.textContent = '生成二维码';
        }
    }

    downloadQRCode() {
        try {
            const qrImage = this.qrCanvas.querySelector('img');
            if (qrImage) {
                const link = document.createElement('a');
                link.download = `qrcode_${new Date().getTime()}.png`;
                link.href = qrImage.src;
                link.click();
            } else {
                this.showError('请先生成二维码');
            }
        } catch (error) {
            console.error('下载失败:', error);
            this.showError('下载二维码失败，请重试');
        }
    }

    clearResult() {
        this.textInput.value = '';
        this.resultSection.style.display = 'none';
        this.hideError();
        this.textInput.focus();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new QRCodeGenerator();
});