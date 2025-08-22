let autoRefreshInterval = null;
let isAutoRefresh = false;

async function fetchCryptoPrices() {
    const loadingDiv = document.getElementById('loadingDiv');
    const errorDiv = document.getElementById('errorDiv');
    const cryptoGrid = document.getElementById('cryptoGrid');
    const fetchBtn = document.getElementById('fetchBtn');

    loadingDiv.style.display = 'block';
    errorDiv.style.display = 'none';
    fetchBtn.disabled = true;

    try {
        const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=usd&include_24hr_change=true');
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }

        const data = await response.json();
        
        const cryptoData = [
            {
                id: 'bitcoin',
                name: 'Bitcoin (BTC)',
                icon: '₿',
                iconClass: 'btc-icon',
                price: data.bitcoin.usd,
                change: data.bitcoin.usd_24h_change
            },
            {
                id: 'ethereum',
                name: 'Ethereum (ETH)',
                icon: 'Ξ',
                iconClass: 'eth-icon',
                price: data.ethereum.usd,
                change: data.ethereum.usd_24h_change
            }
        ];

        cryptoGrid.innerHTML = cryptoData.map(crypto => {
            const changeClass = crypto.change >= 0 ? 'positive' : 'negative';
            const changeSign = crypto.change >= 0 ? '+' : '';
            
            return `
                <div class="crypto-card">
                    <div class="crypto-header">
                        <div class="crypto-icon ${crypto.iconClass}">
                            ${crypto.icon}
                        </div>
                        <div class="crypto-info">
                            <h3>${crypto.name.split(' (')[0]}</h3>
                            <div class="crypto-symbol">${crypto.name.match(/\(([^)]+)\)/)[1]}</div>
                        </div>
                    </div>
                    <div class="crypto-price">$${crypto.price.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
                    <div class="crypto-change ${changeClass}">
                        ${changeSign}${crypto.change.toFixed(2)}% (24h)
                    </div>
                </div>
            `;
        }).join('');

        document.getElementById('lastUpdate').innerHTML = 
            `Última actualización: ${new Date().toLocaleString('es-ES')}`;

    } catch (error) {
        console.error('Error al obtener precios:', error);
        errorDiv.innerHTML = `
            <strong>Error al obtener los datos</strong><br>
            ${error.message}<br>
            <small>Verifica tu conexión a internet e inténtalo de nuevo</small>
        `;
        errorDiv.style.display = 'block';
        cryptoGrid.innerHTML = '';
    } finally {
        loadingDiv.style.display = 'none';
        fetchBtn.disabled = false;
    }
}

function toggleAutoRefresh() {
    const autoRefreshBtn = document.getElementById('autoRefreshBtn');
    
    if (isAutoRefresh) {
       
        clearInterval(autoRefreshInterval);
        autoRefreshInterval = null;
        isAutoRefresh = false;
        autoRefreshBtn.innerHTML = '<span>⏰</span> Auto Actualizar';
        autoRefreshBtn.classList.remove('active');
    } else {
       
        autoRefreshInterval = setInterval(fetchCryptoPrices, 30000);
        isAutoRefresh = true;
        autoRefreshBtn.innerHTML = '<span>⏸️</span> Detener Auto';
        autoRefreshBtn.classList.add('active');
        
        fetchCryptoPrices();
    }
}

function formatPrice(price) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(price);
}

function formatChange(change) {
    const sign = change >= 0 ? '+' : '';
    return `${sign}${change.toFixed(2)}%`;
}

document.addEventListener('DOMContentLoaded', function() {
    console.log('CryptoTracker Pro iniciado');
    fetchCryptoPrices();
});

window.addEventListener('beforeunload', function() {
    if (autoRefreshInterval) {
        clearInterval(autoRefreshInterval);
        console.log('Intervalo de auto-actualización limpiado');
    }
});

window.addEventListener('error', function(event) {
    console.error('Error global capturado:', event.error);
});

function showNotification(message, type = 'info') {
    console.log(`[${type.toUpperCase()}] ${message}`);
}