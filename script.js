class QRCodeGenerator {
    constructor() {
        // 基础元素
        this.textInput = document.getElementById('textInput');
        this.qrSize = document.getElementById('qrSize');
        this.generateBtn = document.getElementById('generateBtn');
        this.resultSection = document.getElementById('resultSection');
        this.qrCanvas = document.getElementById('qrCanvas');
        this.downloadBtn = document.getElementById('downloadBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.errorMessage = document.getElementById('errorMessage');

        // 样式开关和面板
        this.styleToggle = document.getElementById('styleToggle');
        this.styleSection = document.getElementById('styleSection');

        // 样式控制元素
        this.foregroundColor = document.getElementById('foregroundColor');
        this.backgroundColor = document.getElementById('backgroundColor');
        this.borderWidth = document.getElementById('borderWidth');
        this.borderWidthValue = document.getElementById('borderWidthValue');
        this.borderRadius = document.getElementById('borderRadius');
        this.borderRadiusValue = document.getElementById('borderRadiusValue');
        this.borderColor = document.getElementById('borderColor');
        this.errorLevel = document.getElementById('errorLevel');

        // 状态管理
        this.isAdvancedMode = false;

        this.initializeEventListeners();
        this.initializeStyleControls();

        // 初始化默认值（极简模式）
        this.setDefaultSimpleValues();
    }

    initializeEventListeners() {
        this.generateBtn.addEventListener('click', () => this.generateQRCode());
        this.downloadBtn.addEventListener('click', () => this.downloadQRCode());
        this.clearBtn.addEventListener('click', () => this.clearResult());

        // 样式开关事件
        this.styleToggle.addEventListener('click', () => this.toggleAdvancedMode());

        this.textInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
                this.generateQRCode();
            }
        });

        this.textInput.addEventListener('input', () => {
            this.hideError();
        });
    }

    initializeStyleControls() {
        // 预设配色按钮事件
        const presetColors = document.querySelectorAll('.preset-color');
        presetColors.forEach(button => {
            button.addEventListener('click', () => {
                const foreground = button.dataset.foreground;
                const background = button.dataset.background;
                this.foregroundColor.value = foreground;
                this.backgroundColor.value = background;
                this.updateQRStyle();
            });
        });

        // 边框宽度滑块事件
        this.borderWidth.addEventListener('input', () => {
            this.borderWidthValue.textContent = this.borderWidth.value;
            this.updateQRStyle();
        });

        // 边框圆角滑块事件
        this.borderRadius.addEventListener('input', () => {
            this.borderRadiusValue.textContent = this.borderRadius.value;
            this.updateQRStyle();
        });

        // 颜色和样式变化事件
        [this.foregroundColor, this.backgroundColor, this.borderColor, this.errorLevel].forEach(element => {
            element.addEventListener('change', () => this.updateQRStyle());
        });

        // 实时预览 - 所有样式控件都支持实时更新
        [this.foregroundColor, this.backgroundColor, this.borderWidth, this.borderRadius, this.borderColor, this.errorLevel].forEach(element => {
            element.addEventListener('input', () => this.updateQRStyle());
        });
    }

    // 设置极简模式的默认值
    setDefaultSimpleValues() {
        // 重置为经典黑白样式，无边框
        this.foregroundColor.value = '#000000';
        this.backgroundColor.value = '#ffffff';
        this.borderWidth.value = 0;
        this.borderWidthValue.textContent = '0';
        this.borderRadius.value = 0;
        this.borderRadiusValue.textContent = '0';
        this.borderColor.value = '#ffffff';
        this.errorLevel.value = 'M';
    }

    // 切换高级模式
    toggleAdvancedMode() {
        this.isAdvancedMode = !this.isAdvancedMode;

        if (this.isAdvancedMode) {
            // 展开高级模式
            this.styleSection.style.display = 'block';
            this.styleToggle.classList.add('active');
            this.styleSection.classList.add('expanded');
        } else {
            // 收起高级模式，回到极简
            this.styleSection.classList.remove('expanded');
            this.styleToggle.classList.remove('active');
            setTimeout(() => {
                if (!this.isAdvancedMode) {
                    this.styleSection.style.display = 'none';
                }
            }, 300);
        }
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

            // Get error correction level
            const errorLevelMap = {
                'L': QRCode.CorrectLevel.L,
                'M': QRCode.CorrectLevel.M,
                'Q': QRCode.CorrectLevel.Q,
                'H': QRCode.CorrectLevel.H
            };

            // Create new QR code instance
            const qrCode = new QRCode(this.qrCanvas, {
                text: text,
                width: size,
                height: size,
                colorDark: this.foregroundColor.value,
                colorLight: this.backgroundColor.value,
                correctLevel: errorLevelMap[this.errorLevel.value]
            });

            // Apply border styles
            this.updateQRStyle();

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

    updateQRStyle() {
        const qrImage = this.qrCanvas.querySelector('img');
        if (qrImage) {
            // Apply border styles to the QR code image
            const borderWidth = parseInt(this.borderWidth.value);
            const borderRadius = parseInt(this.borderRadius.value);
            const borderColor = this.borderColor.value;

            // 只在边框宽度大于0时应用边框样式
            if (borderWidth > 0) {
                qrImage.style.border = `${borderWidth}px solid ${borderColor}`;
                qrImage.style.borderRadius = `${borderRadius}px`;
                qrImage.style.padding = '5px';
            } else {
                qrImage.style.border = 'none';
                qrImage.style.borderRadius = '0';
                qrImage.style.padding = '0';
            }

            qrImage.style.backgroundColor = this.backgroundColor.value;
            qrImage.style.transition = 'all 0.3s ease';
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