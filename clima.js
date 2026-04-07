// Função para obter a localização do usuário
function obterLocalizacao() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            posicao => {
                const { latitude, longitude } = posicao.coords;
                obterClima(latitude, longitude);
            },
            erro => {
                console.error('Erro ao obter localização:', erro);
                document.getElementById('nome-cidade').textContent = 'Localização não disponível - Digite uma cidade';
            }
        );
    } else {
        console.error('Geolocalização não suportada');
        document.getElementById('nome-cidade').textContent = 'Geolocalização não suportada - Digite uma cidade';
    }
}

// Função para obter clima por latitude/longitude
async function obterClima(latitude, longitude, nomeCidade = null) {
    try {
        const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,relative_humidity_2m,weather_code,wind_speed_10m,apparent_temperature,visibility,pressure_msl&daily=temperature_2m_max,temperature_2m_min,sunset,sunrise&timezone=America/Sao_Paulo`
        );
        
        if (!response.ok) throw new Error('Erro ao buscar dados');
        
        const dados = await response.json();
        const atual = dados.current;
        const diaria = dados.daily;
        
        // Atualizar informações atuais
        document.getElementById('valor-temp').textContent = Math.round(atual.temperature_2m);
        document.getElementById('icone-clima').textContent = obterIconeClima(atual.weather_code);
        document.getElementById('descricao-clima').textContent = obterDescricaoClima(atual.weather_code);
        document.getElementById('info-umidade').textContent = atual.relative_humidity_2m + '%';
        document.getElementById('info-vento').textContent = Math.round(atual.wind_speed_10m) + ' km/h';
        document.getElementById('feels-like').textContent = Math.round(atual.apparent_temperature) + '°C';
        document.getElementById('visibility').textContent = Math.round(atual.visibility / 1000) + ' km';
        document.getElementById('pressure').textContent = Math.round(atual.pressure_msl) + ' hPa';
        
        // Atualizar estatísticas
        document.getElementById('temp-max').textContent = Math.round(diaria.temperature_2m_max[0]) + '°C';
        document.getElementById('temp-min').textContent = Math.round(diaria.temperature_2m_min[0]) + '°C';
        document.getElementById('sunrise').textContent = diaria.sunrise[0].split('T')[1];
        document.getElementById('sunset').textContent = diaria.sunset[0].split('T')[1];
        
        // Se não tinha nome da cidade, usar coordenadas
        if (!nomeCidade) {
            nomeCidade = `Lat: ${latitude.toFixed(2)}, Lon: ${longitude.toFixed(2)}`;
        }
        document.getElementById('nome-cidade').textContent = nomeCidade;
        
    } catch (erro) {
        console.error('Erro:', erro);
        document.getElementById('nome-cidade').textContent = '❌ Erro ao carregar dados do clima';
    }
}

// Função para buscar por nome de cidade
async function buscarPorCidade(nomeCidade) {
    try {
        document.getElementById('nome-cidade').textContent = 'Buscando...';
        
        const response = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(nomeCidade)}&count=1&language=pt&format=json`
        );
        
        if (!response.ok) throw new Error('Erro ao buscar cidade');
        
        const dados = await response.json();
        
        if (dados.results && dados.results.length > 0) {
            const resultado = dados.results[0];
            const latitude = resultado.latitude;
            const longitude = resultado.longitude;
            const nomeCompleto = `${resultado.name}${resultado.admin1 ? ', ' + resultado.admin1 : ''}${resultado.country ? ', ' + resultado.country : ''}`;
            
            obterClima(latitude, longitude, nomeCompleto);
            document.getElementById('input-cidade').value = '';
        } else {
            document.getElementById('nome-cidade').textContent = '❌ Cidade não encontrada';
            console.warn('Nenhum resultado encontrado para:', nomeCidade);
        }
    } catch (erro) {
        console.error('Erro ao buscar cidade:', erro);
        document.getElementById('nome-cidade').textContent = '❌ Erro ao buscar cidade';
    }
}

// Função para obter ícone baseado no código de clima
function obterIconeClima(codigo) {
    // WMO Weather interpretation codes
    if (codigo === 0) return '☀️'; // Clear sky
    if (codigo === 1 || codigo === 2) return '🌤️'; // Partly cloudy
    if (codigo === 3) return '☁️'; // Overcast
    if (codigo === 45 || codigo === 48) return '🌫️'; // Foggy
    if (codigo === 51 || codigo === 53 || codigo === 55) return '🌦️'; // Drizzle
    if (codigo === 61 || codigo === 63 || codigo === 65) return '🌧️'; // Rain
    if (codigo === 71 || codigo === 73 || codigo === 75) return '❄️'; // Snow
    if (codigo === 77) return '❄️'; // Snow grains
    if (codigo === 80 || codigo === 81 || codigo === 82) return '🌧️'; // Rain showers
    if (codigo === 85 || codigo === 86) return '❄️'; // Snow showers
    if (codigo === 95 || codigo === 96 || codigo === 99) return '⛈️'; // Thunderstorm
    return '☁️'; // Default
}

// Função para obter descrição do clima
function obterDescricaoClima(codigo) {
    const descricoes = {
        0: 'Céu Limpo',
        1: 'Principalmente Limpo',
        2: 'Parcialmente Nublado',
        3: 'Nublado',
        45: 'Névoa',
        48: 'Névoa com Deposição',
        51: 'Garoa Leve',
        53: 'Garoa Moderada',
        55: 'Garoa Densa',
        61: 'Chuva Fraca',
        63: 'Chuva Moderada',
        65: 'Chuva Forte',
        71: 'Neve Fraca',
        73: 'Neve Moderada',
        75: 'Neve Forte',
        77: 'Grãos de Neve',
        80: 'Pancadas de Chuva Fraca',
        81: 'Pancadas de Chuva Moderada',
        82: 'Pancadas de Chuva Forte',
        85: 'Pancadas de Neve Fraca',
        86: 'Pancadas de Neve Forte',
        95: 'Tempestade',
        96: 'Tempestade com Granizo Fraco',
        99: 'Tempestade com Granizo Forte'
    };
    return descricoes[codigo] || 'Clima Desconhecido';
}

// Event listeners
document.getElementById('btn-buscar').addEventListener('click', () => {
    const cidade = document.getElementById('input-cidade').value.trim();
    if (cidade) {
        buscarPorCidade(cidade);
    } else {
        alert('Por favor, digite o nome de uma cidade');
    }
});

document.getElementById('input-cidade').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const cidade = document.getElementById('input-cidade').value.trim();
        if (cidade) {
            buscarPorCidade(cidade);
        }
    }
});

// Iniciar ao carregar a página
document.addEventListener('DOMContentLoaded', () => {
    obterLocalizacao();
});
