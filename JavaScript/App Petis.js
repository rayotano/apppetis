document.addEventListener('DOMContentLoaded', () => {
    const cuerpoTabla = document.getElementById('cuerpoTabla');
    const sumaTotalElemento = document.getElementById('sumaTotal');
    const btnAgregar = document.getElementById('btnAgregar');
    const btnGuardar = document.getElementById('btnGuardar');
    const btnEliminar = document.getElementById('btnEliminar');
    const btnEnviar = document.getElementById('btnEnviar');
    // Aviso flotante (reemplaza al alert del navegador)
    const aviso = document.getElementById('aviso');
    let temporizadorAviso;
    function mostrarAviso(mensaje) {
        clearTimeout(temporizadorAviso);
        aviso.textContent = mensaje;
        aviso.classList.add('visible');
        temporizadorAviso = setTimeout(() => aviso.classList.remove('visible'), 2800);
    }

    // Ajusta el tamaño para que hasta 20 filas entren en la pantalla sin scroll
    const MAX_SIN_SCROLL = 20;
    // Mide el alto de pantalla estable (no cambia al esconderse la barra del navegador)
    const medidor = document.createElement('div');
    medidor.style.cssText = 'position:fixed;top:0;width:0;visibility:hidden;height:100vh;height:100svh';
    document.body.appendChild(medidor);

    const vistaControl = document.getElementById('vistaControl');

    function ajustarTabla() {
        const body = document.body;
        const contenedor = document.querySelector('.container');
        const altoPantalla = medidor.offsetHeight;
        const altoPagina = () => contenedor.offsetHeight +
            parseFloat(getComputedStyle(body).paddingTop) +
            parseFloat(getComputedStyle(body).paddingBottom);

        body.classList.remove('compacta', 'sin-portada');
        vistaControl.style.removeProperty('--k');
        if (altoPagina() <= altoPantalla) return; // entra con el diseño normal

        body.classList.add('compacta');
        if (!vistaControl.hidden) {
            ajustarControl(altoPagina, altoPantalla);
            return;
        }
        const filas = Math.min(cuerpoTabla.rows.length, MAX_SIN_SCROLL);
        // Prueba de mayor a menor hasta encontrar el alto de fila que entra
        for (let alto = 40; alto >= 19; alto--) {
            body.style.setProperty('--fila', alto + 'px');
            body.style.setProperty('--letra', Math.max(12, Math.min(17, alto * 0.6)) + 'px');
            const sobrantes = Math.max(0, cuerpoTabla.rows.length - filas);
            const altoSobrante = sobrantes * (alto + 2); // las filas extra sí hacen scroll
            if (altoPagina() - altoSobrante <= altoPantalla) break;
        }
    }

    // Achica Control hasta que entre; si aún no entra, oculta la portada (en celular)
    function ajustarControl(altoPagina, altoPantalla) {
        for (const sinPortada of [false, true]) {
            if (sinPortada && window.innerWidth >= 900) return;
            document.body.classList.toggle('sin-portada', sinPortada);
            for (let k = 100; k >= 68; k -= 4) {
                vistaControl.style.setProperty('--k', k / 100);
                if (altoPagina() <= altoPantalla) return;
            }
        }
    }

    let anchoAnterior = window.innerWidth;
    window.addEventListener('resize', () => {
        // Al abrirse el teclado solo cambia el alto: no se reajusta mientras se escribe
        if (window.innerWidth === anchoAnterior && document.activeElement.matches('input, [contenteditable="true"]')) return;
        anchoAnterior = window.innerWidth;
        ajustarTabla();
    });
    document.fonts.ready.then(ajustarTabla);

    // 1. Función para calcular la suma de la columna de números
    function calcularSuma() {
        const celdasNumero = document.querySelectorAll('.celda-numero');
        let suma = 0;
        
        celdasNumero.forEach(celda => {
            // Convierte el texto a número. Si está vacío o es texto, usa 0
            const valor = parseFloat(celda.innerText) || 0; 
            suma += valor;
        });
        
        sumaTotalElemento.innerText = suma;
    }

    // 2. Event listener para actualizar la suma cuando el usuario escribe
    cuerpoTabla.addEventListener('input', (evento) => {
        // Verifica si la celda editada es de la columna de números
        if (evento.target.classList.contains('celda-numero')) {
            calcularSuma();
        }
        // Al borrar un nombre el navegador puede dejar un <br>; lo quitamos para que vuelva el texto de ayuda
        if (evento.target.classList.contains('celda-nombre') && evento.target.textContent === '') {
            evento.target.replaceChildren();
        }
    });

    // 3. Función para agregar una nueva fila dinámica
    function agregarFila(nombre = '', numero = '0') {
        const tr = document.createElement('tr');
        
        // contenteditable="true" es lo que hace que el texto se pueda modificar
        tr.innerHTML = `
            <td contenteditable="true" class="celda-nombre">${nombre}</td>
            <td contenteditable="true" class="celda-numero">${numero}</td>
        `;
        
        cuerpoTabla.appendChild(tr);
        calcularSuma(); // Recalcula la suma al agregar la fila
        ajustarTabla();
    }

    // Botón para agregar fila vacía
    btnAgregar.addEventListener('click', () => agregarFila());

    // 4. Guardar los datos en el LocalStorage del navegador
    btnGuardar.addEventListener('click', () => {
        const filas = [];
        const todasLasFilas = document.querySelectorAll('#cuerpoTabla tr');
        
        todasLasFilas.forEach(fila => {
            const nombre = fila.querySelector('.celda-nombre').innerText;
            const numero = fila.querySelector('.celda-numero').innerText;
            filas.push({ nombre, numero });
        });
        
        // Convertimos el array a texto para guardarlo
        localStorage.setItem('datosTabla', JSON.stringify(filas));
        mostrarAviso('Datos guardados');
    });

    // 5. Cargar los datos al iniciar la página
    function cargarDatos() {
        const datosGuardados = localStorage.getItem('datosTabla');
        
        if (datosGuardados) {
            // Si hay datos, los convertimos de texto a array y creamos las filas
            const filas = JSON.parse(datosGuardados);
            filas.forEach(fila => agregarFila(fila.nombre, fila.numero));
        } else {
            // Si es la primera vez que entra, crea dos filas vacías por defecto
            agregarFila();
            agregarFila();
        }
    }
// Event listener para eliminar la última fila
btnEliminar.addEventListener('click', () => {
    // lastElementChild selecciona el último elemento (la última fila) dentro del cuerpo de la tabla
    const ultimaFila = cuerpoTabla.lastElementChild;
    
    if (ultimaFila) {
        cuerpoTabla.removeChild(ultimaFila); // Elimina la fila del HTML
        calcularSuma(); // Recalcula la suma total para restar el número eliminado
        ajustarTabla();
    } else {
        mostrarAviso('No hay filas para eliminar');
    }
});
    // 6. Enviar una captura de la tabla por WhatsApp
    const dlgEnviar = document.getElementById('dlgEnviar');
    const vistaPrevia = document.getElementById('vistaPrevia');
    const btnCompartir = document.getElementById('btnCompartir');
    let capturaBlob = null, capturaUrl = '', capturaTexto = '';

    function filasConDatos() {
        return [...cuerpoTabla.querySelectorAll('tr')]
            .map(tr => ({
                nombre: tr.querySelector('.celda-nombre').innerText.trim(),
                conos: tr.querySelector('.celda-numero').innerText.trim()
            }))
            .filter(f => f.nombre || (f.conos && f.conos !== '0'));
    }

    function cargarImagen(src) {
        return new Promise(ok => {
            const img = new Image();
            img.onload = () => ok(img);
            img.onerror = () => ok(null);
            img.src = src;
        });
    }

    function rect(ctx, x, y, w, h, r, color) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
    }

    function recortar(ctx, texto, ancho) {
        if (ctx.measureText(texto).width <= ancho) return texto;
        while (texto.length > 1 && ctx.measureText(texto + '…').width > ancho) texto = texto.slice(0, -1);
        return texto + '…';
    }

    // Dibuja la tabla en un canvas (sin librerías, funciona también sin internet)
    async function crearCaptura(filas, fecha, total) {
        await Promise.all([
            document.fonts.load('400 40px "Young Serif"'),
            document.fonts.load('500 20px "DM Sans"')
        ]).catch(() => {});
        const palmas = await cargarImagen('./img/palmitas.svg');
        const S = 2, W = 560, pad = 28, fila = 52, sep = 8, cab = 160, numW = 120, pie = 72;
        const H = cab + 30 + filas.length * (fila + sep) + 6 + pie + pad;
        const cv = document.createElement('canvas');
        cv.width = W * S; cv.height = H * S;
        const c = cv.getContext('2d');
        c.scale(S, S);
        c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);

        // Portada: atardecer
        const cielo = c.createLinearGradient(0, 0, 0, cab);
        cielo.addColorStop(0, '#ff8d6b'); cielo.addColorStop(.5, '#ffae6e'); cielo.addColorStop(1, '#ffd890');
        c.fillStyle = cielo; c.fillRect(0, 0, W, cab);
        c.save(); c.beginPath(); c.rect(0, 0, W, cab); c.clip();
        const sol = c.createLinearGradient(0, cab - 120, 0, cab + 20);
        sol.addColorStop(0, '#fff6c9'); sol.addColorStop(1, '#ffd166');
        c.beginPath(); c.arc(W - 120, cab - 10, 80, 0, Math.PI * 2);
        c.shadowColor = 'rgba(255,236,158,.7)'; c.shadowBlur = 40; c.fillStyle = sol; c.fill();
        c.restore();
        const mar = c.createLinearGradient(0, cab - 40, 0, cab);
        mar.addColorStop(0, '#128373'); mar.addColorStop(1, '#0b6256');
        c.fillStyle = mar; c.fillRect(0, cab - 40, W, 40);
        if (palmas) {
            const ph = cab - 6, pw = ph * (palmas.naturalWidth || 1) / (palmas.naturalHeight || 1);
            c.drawImage(palmas, W - pw + 14, cab - ph + 2, pw, ph);
        }
        c.fillStyle = '#0c332c'; c.textBaseline = 'alphabetic';
        c.font = '400 40px "Young Serif", Georgia, serif';
        c.fillText('Venta', pad, 62);
        c.fillText('Dos Palmitas', pad, 108);
        c.font = '500 14px "DM Sans", system-ui, sans-serif';
        c.fillStyle = '#e8f6f1';
        c.fillText(fecha, pad, cab - 14);

        // Encabezados de columna
        let y = cab + 22;
        c.fillStyle = '#587069'; c.font = '500 13px "DM Sans", system-ui, sans-serif';
        c.fillText('Cliente', pad + 8, y);
        c.textAlign = 'center';
        c.fillText('Conos', W - pad - numW / 2, y);
        c.textAlign = 'left';
        y += 8;

        // Filas
        const nomW = W - pad * 2 - numW - sep;
        filas.forEach((f, i) => {
            rect(c, pad, y, nomW, fila, 16, '#f0f6f3');
            c.beginPath(); c.arc(pad + 25, y + fila / 2, 15, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill();
            c.fillStyle = '#0b6e5f'; c.font = '600 13px "DM Sans", system-ui, sans-serif';
            c.textAlign = 'center'; c.textBaseline = 'middle';
            c.fillText(String(i + 1), pad + 25, y + fila / 2 + 1);
            c.textAlign = 'left';
            c.fillStyle = '#0c332c'; c.font = '500 18px "DM Sans", system-ui, sans-serif';
            c.fillText(recortar(c, f.nombre || '—', nomW - 60), pad + 50, y + fila / 2 + 1);
            rect(c, W - pad - numW, y, numW, fila, 16, '#fff0d2');
            c.textAlign = 'center'; c.fillStyle = '#0c332c';
            c.font = '400 24px "Young Serif", Georgia, serif';
            c.fillText(recortar(c, f.conos || '0', numW - 16), W - pad - numW / 2, y + fila / 2 + 1);
            c.textAlign = 'left'; c.textBaseline = 'alphabetic';
            y += fila + sep;
        });

        // Total
        y += 6;
        rect(c, pad, y, W - pad * 2, pie, 20, '#0c332c');
        c.textBaseline = 'middle';
        c.fillStyle = '#cfe3dc'; c.font = '500 18px "DM Sans", system-ui, sans-serif';
        c.fillText('Total de conos', pad + 22, y + pie / 2 + 1);
        c.textAlign = 'center'; c.fillStyle = '#ffc15e';
        c.font = '400 34px "Young Serif", Georgia, serif';
        c.fillText(total, W - pad - numW / 2, y + pie / 2 + 2);

        return new Promise(ok => cv.toBlob(ok, 'image/png'));
    }

    function textoResumen(filas, fecha, total) {
        return `*Venta Dos Palmitas* – ${fecha}\n\n` +
            filas.map((f, i) => `${i + 1}. ${f.nombre || '—'}: ${f.conos || 0}`).join('\n') +
            `\n\n*Total de conos: ${total}*`;
    }

    btnEnviar.addEventListener('click', async () => {
        const filas = filasConDatos();
        if (!filas.length) return mostrarAviso('Agrega al menos un cliente para enviar');
        btnEnviar.disabled = true;
        try {
            const fecha = new Date().toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });
            const total = sumaTotalElemento.innerText;
            capturaBlob = await crearCaptura(filas, fecha, total);
            if (!capturaBlob) throw new Error('sin imagen');
            capturaTexto = textoResumen(filas, fecha, total);
            if (capturaUrl) URL.revokeObjectURL(capturaUrl);
            capturaUrl = URL.createObjectURL(capturaBlob);
            vistaPrevia.src = capturaUrl;
            const archivo = new File([capturaBlob], 'Dos-Palmitas.png', { type: 'image/png' });
            btnCompartir.hidden = !(navigator.canShare && navigator.canShare({ files: [archivo] }));
            dlgEnviar.showModal();
        } catch (e) {
            mostrarAviso('No se pudo crear la captura');
        } finally {
            btnEnviar.disabled = false;
        }
    });

    async function copiarImagen() {
        try {
            await navigator.clipboard.write([new ClipboardItem({ 'image/png': capturaBlob })]);
            return true;
        } catch (e) {
            return false;
        }
    }

    dlgEnviar.querySelectorAll('[data-tel]').forEach(b => b.addEventListener('click', () => {
        // Copia la captura y abre el chat de ese número (con el resumen en texto por si no se pega la imagen)
        const copia = copiarImagen();
        window.open(`https://wa.me/${b.dataset.tel}?text=${encodeURIComponent(capturaTexto)}`, '_blank', 'noopener');
        copia.then(ok => mostrarAviso(ok ? 'Captura copiada: pégala en el chat y envía' : 'No se pudo copiar: usa «Descargar imagen» y adjúntala'));
    }));

    btnCompartir.addEventListener('click', async () => {
        try {
            await navigator.share({ files: [new File([capturaBlob], 'Dos-Palmitas.png', { type: 'image/png' })], text: capturaTexto });
        } catch (e) { /* cancelado */ }
    });

    document.getElementById('btnDescargar').addEventListener('click', () => {
        const a = document.createElement('a');
        a.href = capturaUrl;
        a.download = 'Dos-Palmitas-' + new Date().toISOString().slice(0, 10) + '.png';
        a.click();
    });

    document.getElementById('btnCerrarEnvio').addEventListener('click', () => dlgEnviar.close());
    dlgEnviar.addEventListener('click', e => { if (e.target === dlgEnviar) dlgEnviar.close(); });

    // 7. Menú: cambiar entre Ventas y Control
    const botonesMenu = document.querySelectorAll('.menu button');
    botonesMenu.forEach(boton => boton.addEventListener('click', () => {
        botonesMenu.forEach(b => {
            const activo = b === boton;
            document.getElementById(b.dataset.vista).hidden = !activo;
            if (activo) b.setAttribute('aria-current', 'page');
            else b.removeAttribute('aria-current');
        });
        ajustarTabla();
    }));

    // 8. Control de conos y barquillos (se guarda solo)
    // Disponibles = producidos - vendidos
    // Existentes = hechos - producidos - rotos
    const CAMPOS = { conos: ['producidos', 'vendidos', 'rotos'], barquillos: ['hechos'] };
    // base: saldos de versiones anteriores. dias: lo registrado en cada fecha
    let control = { base: { disponibles: 0, existentes: 0 }, dias: {} };

    function fechaClave(f) {
        const dos = n => String(n).padStart(2, '0');
        return `${f.getFullYear()}-${dos(f.getMonth() + 1)}-${dos(f.getDate())}`;
    }
    let hoy = fechaClave(new Date());
    let diaElegido = hoy;

    try {
        const actual = JSON.parse(localStorage.getItem('datosControl3'));
        const v2 = JSON.parse(localStorage.getItem('datosControl2'));
        const v1 = JSON.parse(localStorage.getItem('datosControl'));
        if (actual) {
            control = actual;
        } else if (v2) {
            control.base = v2.base;
            control.dias[hoy] = { conos: v2.conos, barquillos: v2.barquillos };
        } else if (v1) {
            const suma = (lista, campo) => (lista || []).reduce((t, m) => t + (m[campo] || 0), 0);
            control.base.disponibles = suma(v1.conos, 'producidos') - suma(v1.conos, 'vendidos');
            control.base.existentes = suma(v1.barquillos, 'hechos') -
                suma(v1.barquillos, 'producidos') - suma(v1.barquillos, 'rotos');
        }
    } catch (e) { /* datos dañados: se empieza de cero */ }

    // Historial de un apartado en el día elegido
    function historial(clave) {
        return control.dias[diaElegido]?.[clave] || [];
    }
    function agregar(clave, movimiento) {
        control.dias[diaElegido] ||= { conos: [], barquillos: [] };
        control.dias[diaElegido][clave].push(movimiento);
    }

    // Lo que se ve en la tabla: lo de ese día desde la última vez que se borró
    function visible(clave, campo) {
        return historial(clave).reduce((t, m) => m.borrar === campo ? 0 : t + (m[campo] || 0), 0);
    }
    // Saldos al cierre de un día: arrastra todo lo anterior (también lo borrado de la tabla)
    function saldos(hasta = diaElegido) {
        const saldo = { conos: control.base.disponibles, barquillos: control.base.existentes };
        for (const [fecha, dia] of Object.entries(control.dias)) {
            if (fecha > hasta) continue;
            dia.conos.forEach(m => {
                saldo.conos += (m.producidos || 0) - (m.vendidos || 0);
                saldo.barquillos -= (m.producidos || 0) + (m.rotos || 0);
            });
            dia.barquillos.forEach(m => saldo.barquillos += m.hechos || 0);
        }
        return saldo;
    }
    // Un cambio en un día pasado no puede dejar en negativo ese día ni los siguientes
    function revisar() {
        for (const fecha of [diaElegido, ...Object.keys(control.dias).filter(f => f > diaElegido).sort()]) {
            const { conos, barquillos } = saldos(fecha);
            if (conos < 0 || barquillos < 0) {
                const nombre = conos < 0 ? 'disponibles' : 'existentes';
                const dia = fecha === diaElegido ? 'este día' : 'un día posterior';
                return `No alcanza: faltarían ${nombre} en ${dia}`;
            }
        }
        return '';
    }

    // Botones de lunes a domingo de la semana actual
    const barraDias = document.getElementById('dias');
    function pintarDias() {
        const lunes = new Date();
        lunes.setDate(lunes.getDate() - (lunes.getDay() + 6) % 7);
        barraDias.replaceChildren(...['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((nombre, i) => {
            const fecha = new Date(lunes.getFullYear(), lunes.getMonth(), lunes.getDate() + i);
            const clave = fechaClave(fecha);
            const boton = document.createElement('button');
            boton.type = 'button';
            boton.innerHTML = `${nombre}<small>${fecha.getDate()}</small>`;
            boton.disabled = clave > hoy;
            boton.setAttribute('aria-pressed', clave === diaElegido);
            boton.addEventListener('click', () => {
                diaElegido = clave;
                bloques.forEach(b => b.querySelector('form').reset());
                pintar();
            });
            return boton;
        }));
    }
    // Si la app queda abierta y cambia la fecha, pasa al día nuevo
    document.addEventListener('visibilitychange', () => {
        const nuevo = fechaClave(new Date());
        if (document.hidden || nuevo === hoy) return;
        hoy = diaElegido = nuevo;
        pintar();
    });

    const bloques = [...document.querySelectorAll('.bloque')];

    function pintar() {
        pintarDias();
        const saldo = saldos();
        bloques.forEach(bloque => {
            const clave = bloque.dataset.inventario;
            CAMPOS[clave].forEach(campo => {
                const numero = visible(clave, campo);
                bloque.querySelector(`[data-total="${campo}"]`).textContent = numero;
                bloque.querySelector(`[data-borrar="${campo}"]`).disabled = !numero;
            });
            bloque.querySelector('[data-saldo]').textContent = saldo[clave];
            bloque.querySelector('.btn-deshacer').disabled = !historial(clave).length;
        });
    }

    function guardar() {
        localStorage.setItem('datosControl3', JSON.stringify(control));
        pintar();
    }

    bloques.forEach(bloque => {
        const clave = bloque.dataset.inventario;
        const formulario = bloque.querySelector('form');

        formulario.addEventListener('submit', evento => {
            evento.preventDefault();
            const movimiento = {};
            for (const campo of CAMPOS[clave]) {
                const input = formulario.elements[campo];
                const valor = Number(input.value);
                if (input.validity.badInput || !Number.isInteger(valor) || valor < 0) {
                    return mostrarAviso('Usa números enteros, sin signo');
                }
                movimiento[campo] = valor;
            }
            if (!Object.values(movimiento).some(v => v > 0)) return mostrarAviso('Escribe una cantidad');
            agregar(clave, movimiento);
            const problema = revisar();
            if (problema) {
                historial(clave).pop();
                return mostrarAviso(problema);
            }
            guardar();
            formulario.reset();
            mostrarAviso('Registrado');
        });

        // Borrar un número de la tabla sin cambiar disponibles ni existentes
        bloque.querySelectorAll('.btn-borrar').forEach(boton => boton.addEventListener('click', () => {
            agregar(clave, { borrar: boton.dataset.borrar });
            guardar();
            mostrarAviso('Número borrado');
        }));

        bloque.querySelector('.btn-deshacer').addEventListener('click', () => {
            const ultimo = historial(clave).pop();
            const problema = revisar();
            if (problema) {
                historial(clave).push(ultimo);
                return mostrarAviso(problema);
            }
            guardar();
            mostrarAviso('Deshecho');
        });
    });
    pintar();

    // Iniciar la carga al abrir la página
    cargarDatos();
});

// Permite instalar la app y abrirla sin internet (solo funciona en https o localhost)
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js');
}
