let currentRate = null;

async function fetchRate() {
  const icon = document.getElementById('refresh-icon');
  const rateCard = document.getElementById('rate-card');
  const errorCard = document.getElementById('error-card');

  // Animación del botón
  icon.classList.add('spinning');
  setTimeout(() => icon.classList.remove('spinning'), 600);

  try {
    const response = await fetch('https://co.dolarapi.com/v1/cotizaciones/usd');

    if (!response.ok) {
      throw new Error('No se pudo conectar con la API (status ' + response.status + ')');
    }

    const data = await response.json();

    // Obtener la tasa (promedio, o venta si no hay promedio)
    currentRate = parseFloat(data.promedio ?? data.venta ?? data.compra);

    if (!currentRate || isNaN(currentRate)) {
      throw new Error('La API no devolvió una tasa válida');
    }

    // Mostrar tasa
    document.getElementById('rate-value').textContent =
      currentRate.toLocaleString('es-CO', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });

    // Mostrar fecha
    const fechaRaw = data.fechaActualizacion ?? data.fecha ?? null;
    if (fechaRaw) {
      const fecha = new Date(fechaRaw);
      document.getElementById('rate-date').textContent =
        fecha.toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' });
    } else {
      document.getElementById('rate-date').textContent =
        new Date().toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' });
    }

    rateCard.style.display = 'block';
    errorCard.style.display = 'none';

    // Recalcular si ya hay un valor ingresado
    convert();

  } catch (err) {
    errorCard.style.display = 'block';
    document.getElementById('error-msg').textContent =
      '⚠️ Error: ' + err.message + '. Verifica tu conexión o intenta más tarde.';
    rateCard.style.display = 'none';
  }
}

function convert() {
  const input = parseFloat(document.getElementById('usd-input').value);
  const result = document.getElementById('cop-result');

  if (!currentRate) {
    result.textContent = 'Cargando tasa...';
    return;
  }

  if (isNaN(input) || input < 0) {
    result.textContent = '—';
    return;
  }

  const cop = input * currentRate;
  result.textContent = '$ ' + cop.toLocaleString('es-CO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }) + ' COP';
}

// Cargar la tasa al iniciar la página
fetchRate();