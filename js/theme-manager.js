// =====================
// SISTEMA DE TEMAS UNIFICADO
// =====================

class ThemeManager {
    constructor() {
        this.currentTheme = localStorage.getItem('theme') || 'default';
        this.init();
    }
    
    init() {
        // Aplica o tema salvo ao carregar
        this.applyTheme(this.currentTheme);
        
        // Configura event listeners
        this.setupEventListeners();
        
        // Escuta mudanças no localStorage de outras abas
        window.addEventListener('storage', (e) => {
            if (e.key === 'theme') {
                this.currentTheme = e.newValue || 'default';
                this.applyTheme(this.currentTheme);
            }
        });
    }
    
    setupEventListeners() {
        // Botões de tema com data-theme
        document.querySelectorAll('[data-theme]').forEach(el => {
            el.addEventListener('click', (e) => {
                e.preventDefault();
                const theme = el.getAttribute('data-theme');
                this.changeTheme(theme);
            });
        });
        
        // Select de configuração de tema
        const configTheme = document.getElementById('config-theme');
        if (configTheme) {
            configTheme.addEventListener('change', () => {
                this.changeTheme(configTheme.value);
            });
            // Define o valor atual
            configTheme.value = this.currentTheme;
        }
        
        // Outros seletores de tema
        const themeSelector = document.getElementById('theme-selector');
        if (themeSelector) {
            themeSelector.addEventListener('change', () => {
                this.changeTheme(themeSelector.value);
            });
            themeSelector.value = this.currentTheme;
        }
    }
    
    changeTheme(theme) {
        this.currentTheme = theme;
        this.applyTheme(theme);
        localStorage.setItem('theme', theme);
        
        // Dispara evento customizado para outras partes da aplicação
        window.dispatchEvent(new CustomEvent('themeChanged', { 
            detail: { theme: theme } 
        }));
    }
    
    applyTheme(theme) {
        // Remove todas as classes de tema do body
        document.body.classList.remove('dark', 'theme-green', 'theme-red', 'theme-blue');
        
        // Remove classes da navbar se existir
        const navbar = document.getElementById('main-navbar');
        if (navbar) {
            navbar.classList.remove('bg-primary', 'bg-dark', 'bg-success', 'bg-danger', 'bg-info');
        }
        
        // Aplica o novo tema
        switch(theme) {
            case 'dark':
                document.body.classList.add('dark');
                if (navbar) navbar.classList.add('bg-dark');
                break;
            case 'green':
                document.body.classList.add('theme-green');
                if (navbar) navbar.classList.add('bg-success');
                break;
            case 'red':
                document.body.classList.add('theme-red');
                if (navbar) navbar.classList.add('bg-danger');
                break;
            case 'blue':
                document.body.classList.add('theme-blue');
                if (navbar) navbar.classList.add('bg-info');
                break;
            default:
                // Tema padrão
                if (navbar) navbar.classList.add('bg-primary');
                break;
        }
        
        // Atualiza variáveis CSS customizadas se necessário
        this.updateCSSVariables(theme);
        
        // Atualiza elementos específicos da página
        this.updatePageSpecificElements(theme);
    }
    
    updateCSSVariables(theme) {
        const root = document.documentElement;
        
        switch(theme) {
            case 'dark':
                root.style.setProperty('--primary-color', '#6c757d');
                root.style.setProperty('--background-color', '#212529');
                root.style.setProperty('--text-color', '#ffffff');
                break;
            case 'green':
                root.style.setProperty('--primary-color', '#198754');
                root.style.setProperty('--background-color', '#f8f9fa');
                root.style.setProperty('--text-color', '#212529');
                break;
            case 'red':
                root.style.setProperty('--primary-color', '#dc3545');
                root.style.setProperty('--background-color', '#f8f9fa');
                root.style.setProperty('--text-color', '#212529');
                break;
            case 'blue':
                root.style.setProperty('--primary-color', '#0dcaf0');
                root.style.setProperty('--background-color', '#f8f9fa');
                root.style.setProperty('--text-color', '#212529');
                break;
            default:
                root.style.setProperty('--primary-color', '#0d6efd');
                root.style.setProperty('--background-color', '#ffffff');
                root.style.setProperty('--text-color', '#212529');
                break;
        }
    }
    
    updatePageSpecificElements(theme) {
        // Atualiza cor do círculo do Pomodoro
        const progressBar = document.getElementById('progress-circle');
        if (progressBar) {
            switch(theme) {
                case 'dark':
                    progressBar.style.stroke = '#6c757d';
                    break;
                case 'green':
                    progressBar.style.stroke = '#198754';
                    break;
                case 'red':
                    progressBar.style.stroke = '#dc3545';
                    break;
                case 'blue':
                    progressBar.style.stroke = '#0dcaf0';
                    break;
                default:
                    progressBar.style.stroke = '#0d6efd';
                    break;
            }
        }
        
        // Atualiza outros elementos específicos conforme necessário
        this.updateChartColors(theme);
    }
    
    updateChartColors(theme) {
        // Se houver gráficos Chart.js, atualiza as cores
        if (typeof Chart !== 'undefined' && window.myChart) {
            let primaryColor, secondaryColor;
            
            switch(theme) {
                case 'dark':
                    primaryColor = '#6c757d';
                    secondaryColor = '#495057';
                    break;
                case 'green':
                    primaryColor = '#198754';
                    secondaryColor = '#20c997';
                    break;
                case 'red':
                    primaryColor = '#dc3545';
                    secondaryColor = '#fd7e14';
                    break;
                case 'blue':
                    primaryColor = '#0dcaf0';
                    secondaryColor = '#6f42c1';
                    break;
                default:
                    primaryColor = '#0d6efd';
                    secondaryColor = '#6610f2';
                    break;
            }
            
            // Atualiza as cores do gráfico
            if (window.myChart.data.datasets) {
                window.myChart.data.datasets.forEach(dataset => {
                    if (dataset.backgroundColor) {
                        dataset.backgroundColor = primaryColor;
                    }
                    if (dataset.borderColor) {
                        dataset.borderColor = primaryColor;
                    }
                });
                window.myChart.update();
            }
        }
    }
    
    getCurrentTheme() {
        return this.currentTheme;
    }
}

// Inicializa o gerenciador de temas quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    window.themeManager = new ThemeManager();
});

// Exporta para uso global
window.ThemeManager = ThemeManager;
