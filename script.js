// Smooth scroll para âncoras
// =============================
const anchors = document.querySelectorAll('a[href^="#"]');

anchors.forEach((a) => {
  a.addEventListener('click', (e) => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});


// =============================
// CLIMA (com proteção de erro)
// =============================
async function fetchWeather(lat, lon) {
  const weatherBox = document.getElementById('weather-display');
  if (!weatherBox) return; // 🔐 protege páginas sem clima

  try {
    const url = lat && lon
      ? `https://wttr.in/~${lat},${lon}?format=j1&lang=pt`
      : `https://wttr.in/SaoPaulo?format=j1&lang=pt`;

    const response = await fetch(url);
    const data = await response.json();

    const temp = data.current_condition[0].temp_C;
    const condition = data.current_condition[0].weatherDesc[0].value;

    weatherBox.innerText = `Clima: ${temp}°C, ${condition}`;
  } catch (error) {
    weatherBox.innerText = 'Clima: Indisponível';
    console.error(error);
  }
}


// =============================
// LOCALIZAÇÃO SEGURA
// =============================
function getLocationAndFetchWeather() {
  const weatherBox = document.getElementById('weather-display');
  if (!weatherBox) return; // 🔐 evita erro em outras páginas

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        fetchWeather(
          position.coords.latitude,
          position.coords.longitude
        );
      },
      () => fetchWeather()
    );
  } else {
    fetchWeather();
  }
}

getLocationAndFetchWeather();
