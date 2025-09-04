    const rouletteApp = {
      config: {
        prizes: [
          { id: 'discount_50', label: '50%\nOFF', color: ['#C8A8D8', '#E6E6FA'] },
          { id: 'discount_20', label: '20%\nOFF', color: ['#F4E4E4', '#F8F6F0'] },
          { id: 'discount_30', label: '30%\nOFF', color: ['#E8B4CB', '#FFB3BA'] },
          { id: 'discount_25', label: '25%\nOFF', color: ['#F7E7CE', '#FFF8DC'] },
          { id: 'discount_15', label: '15%\nOFF', color: ['#B5C99A', '#E6E6FA'] },
          { id: 'discount_5', label: '5%\nOFF', color: ['#F8F6F0', '#F7E7CE'] },
          { id: 'discount_10', label: '10%\nOFF', color: ['#D4A5A5', '#E8B4B8'] },
          { id: 'discount_15_duplicate', label: '15%\nOFF', color: ['#FFB3BA', '#F4E4E4'] }
        ],
        spinDuration: 5000,
        minSpins: 5,
        maxSpins: 8
      },
      state: { isSpinning: false, currentRotation: 0 },
      elements: {},
      audioContext: null,

      init() {
        this.elements.roulette = document.getElementById('roulette');
        this.elements.spinButton = document.getElementById('spinButton');
        this.elements.resultModal = document.getElementById('resultModal');
        this.elements.prizeText = document.getElementById('prizeText');
        this.elements.closeModalButton = document.getElementById('closeModalButton');
        
        this._initAudioContext();
        this._generateRouletteUI();
        this._checkSpinCooldown();

        this.elements.spinButton.addEventListener('click', () => this.spin());
        this.elements.closeModalButton.addEventListener('click', () => this._closeModal());
      },

      _initAudioContext() {
        try {
          this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
          console.log('Audio no soportado');
        }
      },

      _checkSpinCooldown() {
        const lastSpinTime = localStorage.getItem('lastSpinTime');
        if (lastSpinTime) {
          const timeSinceLastSpin = Date.now() - parseInt(lastSpinTime);
          const cooldownPeriod = 24 * 60 * 60 * 1000; // 24 horas en milisegundos
          
          if (timeSinceLastSpin < cooldownPeriod) {
            this._disableButton();
            this._startCooldownTimer(cooldownPeriod - timeSinceLastSpin);
          }
        }
      },

      _disableButton() {
        this.elements.spinButton.disabled = true;
        this.elements.spinButton.style.opacity = '0.6';
        this.elements.spinButton.style.cursor = 'not-allowed';
      },

      _enableButton() {
        this.elements.spinButton.disabled = false;
        this.elements.spinButton.style.opacity = '1';
        this.elements.spinButton.style.cursor = 'pointer';
        this.elements.spinButton.textContent = '🎀 ¡GIRAR RULETA!';
      },

      _startCooldownTimer(remainingTime) {
        const updateButton = () => {
          const hours = Math.floor(remainingTime / (1000 * 60 * 60));
          const minutes = Math.floor((remainingTime % (1000 * 60 * 60)) / (1000 * 60));
          const seconds = Math.floor((remainingTime % (1000 * 60)) / 1000);
          
          this.elements.spinButton.textContent = `⏰ Próximo giro en: ${hours}h ${minutes}m ${seconds}s`;
          
          if (remainingTime <= 0) {
            this._enableButton();
            return;
          }
          
          remainingTime -= 1000;
          setTimeout(updateButton, 1000);
        };
        
        updateButton();
      },

      _saveSpinTime() {
        localStorage.setItem('lastSpinTime', Date.now().toString());
      },

      _playSpinSound() {
        if (!this.audioContext) return;

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(220, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(110, this.audioContext.currentTime + 0.5);
        
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.1, this.audioContext.currentTime + 0.1);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.5);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.5);
      },

      _playCelebrationSound() {
        if (!this.audioContext) return;

        this._playTrumpetFanfare(0);
        setTimeout(() => this._playFireworkExplosion(0), 200);
        setTimeout(() => this._playFireworkExplosion(150), 500);
        setTimeout(() => this._playFireworkExplosion(300), 800);
        setTimeout(() => this._playMagicalChimes(), 600);
        setTimeout(() => this._playEpicExplosion(), 1200);
        setTimeout(() => this._playVictoryMelody(), 1500);
      },

      _playTrumpetFanfare(delay) {
        if (!this.audioContext) return;
        
        const startTime = this.audioContext.currentTime + delay / 1000;
        const notes = [523.25, 659.25, 783.99, 1046.50];
        
        notes.forEach((frequency, index) => {
          const oscillator = this.audioContext.createOscillator();
          const gainNode = this.audioContext.createGain();
          
          oscillator.connect(gainNode);
          gainNode.connect(this.audioContext.destination);
          
          oscillator.type = 'sawtooth';
          oscillator.frequency.value = frequency;
          
          const noteStart = startTime + index * 0.15;
          const noteDuration = 0.3;
          
          gainNode.gain.setValueAtTime(0, noteStart);
          gainNode.gain.linearRampToValueAtTime(0.3, noteStart + 0.02);
          gainNode.gain.exponentialRampToValueAtTime(0.1, noteStart + noteDuration * 0.8);
          gainNode.gain.exponentialRampToValueAtTime(0.001, noteStart + noteDuration);
          
          oscillator.start(noteStart);
          oscillator.stop(noteStart + noteDuration);
        });
      },

      _playFireworkExplosion(pitch) {
        if (!this.audioContext) return;
        
        const bufferSize = this.audioContext.sampleRate * 0.8;
        const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
          const envelope = Math.exp(-i / (bufferSize * 0.1));
          data[i] = (Math.random() * 2 - 1) * envelope;
        }
        
        const source = this.audioContext.createBufferSource();
        const gainNode = this.audioContext.createGain();
        const filter = this.audioContext.createBiquadFilter();
        
        source.buffer = buffer;
        source.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        filter.type = 'bandpass';
        filter.frequency.value = 200 + pitch;
        filter.Q.value = 1.5;
        
        const startTime = this.audioContext.currentTime;
        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(0.4, startTime + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.1, startTime + 0.2);
        gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + 0.8);
        
        source.start(startTime);
        source.stop(startTime + 0.8);
      },

      _playMagicalChimes() {
        if (!this.audioContext) return;
        
        const frequencies = [1318.51, 1567.98, 2093.00, 2637.02];
        
        frequencies.forEach((freq, index) => {
          setTimeout(() => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.type = 'sine';
            oscillator.frequency.value = freq;
            
            const startTime = this.audioContext.currentTime;
            const duration = 1.5;
            
            gainNode.gain.setValueAtTime(0, startTime);
            gainNode.gain.linearRampToValueAtTime(0.2, startTime + 0.05);
            gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
            
            oscillator.start(startTime);
            oscillator.stop(startTime + duration);
          }, index * 100);
        });
      },

      _playEpicExplosion() {
        if (!this.audioContext) return;
        
        const duration = 1.2;
        const bufferSize = this.audioContext.sampleRate * duration;
        const buffer = this.audioContext.createBuffer(2, bufferSize, this.audioContext.sampleRate);
        
        const leftData = buffer.getChannelData(0);
        const rightData = buffer.getChannelData(1);
        
        for (let i = 0; i < bufferSize; i++) {
          const envelope = Math.exp(-i / (bufferSize * 0.15));
          leftData[i] = (Math.random() * 2 - 1) * envelope * 0.8;
          rightData[i] = (Math.random() * 2 - 1) * envelope * 0.8;
        }
        
        const source = this.audioContext.createBufferSource();
        const gainNode = this.audioContext.createGain();
        const lowPassFilter = this.audioContext.createBiquadFilter();
        const highPassFilter = this.audioContext.createBiquadFilter();
        
        source.buffer = buffer;
        source.connect(highPassFilter);
        highPassFilter.connect(lowPassFilter);
        lowPassFilter.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        lowPassFilter.type = 'lowpass';
        lowPassFilter.frequency.value = 800;
        highPassFilter.type = 'highpass';
        highPassFilter.frequency.value = 80;
        
        const startTime = this.audioContext.currentTime;
        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(0.6, startTime + 0.03);
        gainNode.gain.exponentialRampToValueAtTime(0.2, startTime + 0.3);
        gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
        
        source.start(startTime);
        source.stop(startTime + duration);
      },

      _playVictoryMelody() {
        if (!this.audioContext) return;
        
        const melody = [
          { freq: 523.25, duration: 0.2 },
          { freq: 659.25, duration: 0.2 },
          { freq: 783.99, duration: 0.2 },
          { freq: 1046.50, duration: 0.4 },
          { freq: 783.99, duration: 0.2 },
          { freq: 1046.50, duration: 0.6 }
        ];
        
        let currentTime = 0;
        melody.forEach((note) => {
          setTimeout(() => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.type = 'triangle';
            oscillator.frequency.value = note.freq;
            
            const startTime = this.audioContext.currentTime;
            
            gainNode.gain.setValueAtTime(0, startTime);
            gainNode.gain.linearRampToValueAtTime(0.25, startTime + 0.02);
            gainNode.gain.exponentialRampToValueAtTime(0.1, startTime + note.duration * 0.8);
            gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + note.duration);
            
            oscillator.start(startTime);
            oscillator.stop(startTime + note.duration);
          }, currentTime * 1000);
          
          currentTime += note.duration;
        });
      },

      _generateRouletteUI() {
        const prizeCount = this.config.prizes.length;
        const segmentAngle = 360 / prizeCount;
        const radius = 200; // Usado como base para cálculos, no como tamaño fijo
        const svgNS = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(svgNS, 'svg');
        svg.setAttribute('viewBox', `0 0 ${radius * 2} ${radius * 2}`);
        svg.setAttribute('class', 'roulette-svg');
        const defs = document.createElementNS(svgNS, 'defs');
        svg.appendChild(defs);

        for (let i = 0; i < prizeCount; i++) {
          const prize = this.config.prizes[i];
          const currentAngle = i * segmentAngle;
          const gradient = document.createElementNS(svgNS, 'linearGradient');
          gradient.setAttribute('id', `gradient${i}`);
          ['0%', '100%'].forEach((offset, idx) => {
            const stop = document.createElementNS(svgNS, 'stop');
            stop.setAttribute('offset', offset);
            stop.setAttribute('stop-color', prize.color[idx]);
            gradient.appendChild(stop);
          });
          defs.appendChild(gradient);
          const path = document.createElementNS(svgNS, 'path');
          const startRad = (currentAngle - 90) * Math.PI / 180;
          const endRad = (currentAngle + segmentAngle - 90) * Math.PI / 180;
          const x1 = radius + radius * Math.cos(startRad);
          const y1 = radius + radius * Math.sin(startRad);
          const x2 = radius + radius * Math.cos(endRad);
          const y2 = radius + radius * Math.sin(endRad);
          const d = `M${radius},${radius} L${x1},${y1} A${radius},${radius} 0 0 1 ${x2},${y2} Z`;
          path.setAttribute('d', d);
          path.setAttribute('fill', `url(#gradient${i})`);
          svg.appendChild(path);
          const textElement = document.createElement('div');
          textElement.className = 'prize-text';
          textElement.innerHTML = prize.label.replace('\n', '<br>');
          const textAngle = currentAngle + segmentAngle / 2;
          const textRad = (textAngle - 90) * Math.PI / 180;
          const textRadius = radius * 0.72;
          const textX = radius + textRadius * Math.cos(textRad);
          const textY = radius + textRadius * Math.sin(textRad);

          // AJUSTE CLAVE: Convertir coordenadas de píxeles a porcentajes
          const textXPercent = (textX / (radius * 2)) * 100;
          const textYPercent = (textY / (radius * 2)) * 100;
          
          let rotation = textAngle;
          if (textAngle > 90 && textAngle <= 270) {
            rotation = textAngle + 180;
          }
          
          textElement.style.transform = `translate(-50%, -50%) rotate(${rotation}deg)`;
          textElement.style.left = `${textXPercent}%`; // Usar porcentaje
          textElement.style.top = `${textYPercent}%`;  // Usar porcentaje
          this.elements.roulette.appendChild(textElement);
        }
        this.elements.roulette.appendChild(svg);
        
        // Crear el logo central con la imagen
        const centerLogo = document.createElement('div');
        centerLogo.className = 'center-logo';
        
        // Crear la imagen del logo
        const logoImage = document.createElement('img');
        logoImage.src = 'logo.jpg';
        logoImage.alt = 'Laura Díaz Nails Spa';
        logoImage.className = 'center-logo-image';
        
        centerLogo.appendChild(logoImage);
        this.elements.roulette.appendChild(centerLogo);
      },

      _selectWeightedPrize() {
        const probabilities = [
          { index: 0, prob: 1 }, { index: 1, prob: 5 }, { index: 2, prob: 3 },
          { index: 3, prob: 8 }, { index: 4, prob: 25 }, { index: 5, prob: 35 },
          { index: 6, prob: 20 }, { index: 7, prob: 3 }
        ];
        const totalProb = probabilities.reduce((sum, p) => sum + p.prob, 0);
        const random = Math.random() * totalProb;
        let cumulative = 0;
        for (const option of probabilities) {
          cumulative += option.prob;
          if (random <= cumulative) return option.index;
        }
        return 5;
      },

      spin() {
        if (this.state.isSpinning) return;
        
        if (this.audioContext && this.audioContext.state === 'suspended') {
          this.audioContext.resume();
        }
        
        this.state.isSpinning = true;
        this.elements.spinButton.disabled = true;
        this.elements.spinButton.textContent = 'Girando...';

        this._playSpinSound();

        const winningSegmentIndex = this._selectWeightedPrize();
        const selectedPrize = this.config.prizes[winningSegmentIndex];
        const prizeCount = this.config.prizes.length;
        const segmentAngle = 360 / prizeCount;
        const stopAngle = 360 - (winningSegmentIndex * segmentAngle) - (segmentAngle / 2);
        const extraSpins = this.config.minSpins + Math.floor(Math.random() * (this.config.maxSpins - this.config.minSpins));
        
        const finalRotation = this.state.currentRotation + (extraSpins * 360) + (stopAngle - (this.state.currentRotation % 360));

        anime({
          targets: this.elements.roulette,
          rotate: finalRotation,
          duration: this.config.spinDuration,
          easing: 'easeOutCubic',
          complete: () => {
            const normalizedAngle = finalRotation % 360;
            anime.set(this.elements.roulette, { rotate: normalizedAngle });
            this.state.currentRotation = normalizedAngle;
            
            this.state.isSpinning = false;
            
            // Guardar el tiempo del giro y desactivar el botón por 24 horas
            this._saveSpinTime();
            this._disableButton();
            this._startCooldownTimer(24 * 60 * 60 * 1000); // 24 horas
            
            this._launchFireworksConfetti();
            this._playCelebrationSound();
            
            setTimeout(() => this._showResult(selectedPrize), 1000);
          }
        });
      },

      _showResult(prize) {
        const discountValue = prize.label.match(/\d+/)[0];
        const prizeMessage = prize.id === 'discount_50'
          ? `🎊 ¡Premio Mayor! Has ganado un ${discountValue}% de descuento!`
          : `¡Has ganado un ${discountValue}% de descuento!`;
        
        document.getElementById('modalHeader').textContent = '🎉 ¡Felicidades!';
        this.elements.prizeText.textContent = prizeMessage;
        
        this.elements.resultModal.style.display = 'flex';
      },

      _closeModal() {
        this.elements.resultModal.style.display = 'none';
      },

      _launchFireworksConfetti() {
        // Colores vibrantes para simular pólvora de celebración
        const fireworkColors = [
          '#FF0080', '#FF4500', '#FFD700', '#00FF00', '#00BFFF', 
          '#8A2BE2', '#FF69B4', '#32CD32', '#FF1493', '#00CED1',
          '#FF6347', '#9370DB', '#00FA9A', '#FF8C00', '#1E90FF',
          '#DC143C', '#ADFF2F', '#FF00FF', '#00FF7F', '#4169E1'
        ];

        // Explosion central masiva (como pólvora principal)
        confetti({
          particleCount: 300,
          spread: 360,
          startVelocity: 45,
          gravity: 0.8,
          ticks: 200,
          origin: { x: 0.5, y: 0.5 },
          colors: fireworkColors,
          shapes: ['circle', 'square'],
          scalar: 1.2
        });

        // Explosiones desde múltiples puntos (simulando castillo de pólvora)
        setTimeout(() => {
          // Esquina superior izquierda
          confetti({
            particleCount: 150,
            spread: 120,
            startVelocity: 35,
            origin: { x: 0.1, y: 0.1 },
            colors: ['#FF0000', '#FFD700', '#FF4500', '#FF6347', '#DC143C'],
            gravity: 0.6,
            ticks: 150
          });
          
          // Esquina superior derecha
          confetti({
            particleCount: 150,
            spread: 120,
            startVelocity: 35,
            origin: { x: 0.9, y: 0.1 },
            colors: ['#00FF00', '#32CD32', '#ADFF2F', '#00FA9A', '#00FF7F'],
            gravity: 0.6,
            ticks: 150
          });
        }, 300);

        // Lluvia de pólvora desde arriba
        setTimeout(() => {
          const duration = 4000;
          const animationEnd = Date.now() + duration;
          
          const interval = setInterval(() => {
            const timeLeft = animationEnd - Date.now();
            
            if (timeLeft <= 0) {
              return clearInterval(interval);
            }
            
            const particleCount = 40;
            const startVelocity = Math.random() * 15 + 20;
            
            confetti({
              particleCount,
              startVelocity,
              spread: 360,
              ticks: 80,
              gravity: Math.random() * 0.4 + 0.4,
              origin: {
                x: Math.random(),
                y: -0.1
              },
              colors: fireworkColors.slice(Math.floor(Math.random() * 10), Math.floor(Math.random() * 10) + 10),
              shapes: ['circle'],
              scalar: Math.random() * 0.8 + 0.8
            });
          }, 150);
        }, 600);

        // Explosión lateral izquierda
        setTimeout(() => {
          confetti({
            particleCount: 100,
            spread: 180,
            startVelocity: 40,
            origin: { x: 0, y: 0.5 },
            colors: ['#8A2BE2', '#9370DB', '#FF00FF', '#FF69B4', '#FF1493'],
            gravity: 0.7,
            ticks: 120,
            angle: 45
          });
        }, 800);

        // Explosión lateral derecha
        setTimeout(() => {
          confetti({
            particleCount: 100,
            spread: 180,
            startVelocity: 40,
            origin: { x: 1, y: 0.5 },
            colors: ['#00BFFF', '#1E90FF', '#00CED1', '#4169E1', '#00FA9A'],
            gravity: 0.7,
            ticks: 120,
            angle: 135
          });
        }, 1000);

        // Gran finale - Explosión masiva desde abajo
        setTimeout(() => {
          confetti({
            particleCount: 400,
            spread: 160,
            startVelocity: 60,
            origin: { x: 0.5, y: 1 },
            colors: fireworkColors,
            gravity: 0.9,
            ticks: 250,
            shapes: ['circle', 'square'],
            scalar: 1.5
          });
          
          // Explosiones adicionales para el finale
          setTimeout(() => {
            confetti({
              particleCount: 200,
              spread: 100,
              startVelocity: 50,
              origin: { x: 0.2, y: 0.8 },
              colors: ['#FF0080', '#FFD700', '#00FF00', '#FF4500', '#8A2BE2']
            });
          }, 200);
          
          setTimeout(() => {
            confetti({
              particleCount: 200,
              spread: 100,
              startVelocity: 50,
              origin: { x: 0.8, y: 0.8 },
              colors: ['#FF69B4', '#32CD32', '#00BFFF', '#FF6347', '#9370DB']
            });
          }, 400);
        }, 1200);

        // Lluvia dorada final (como chispas que caen)
        setTimeout(() => {
          const duration = 2000;
          const animationEnd = Date.now() + duration;
          
          const goldenRain = setInterval(() => {
            const timeLeft = animationEnd - Date.now();
            
            if (timeLeft <= 0) {
              return clearInterval(goldenRain);
            }
            
            confetti({
              particleCount: 20,
              startVelocity: 10,
              spread: 50,
              ticks: 100,
              gravity: 0.3,
              origin: {
                x: Math.random(),
                y: -0.1
              },
              colors: ['#FFD700', '#FFA500', '#FF8C00', '#DAA520'],
              shapes: ['circle'],
              scalar: 0.6
            });
          }, 100);
        }, 1800);
      }
    };

    document.addEventListener('DOMContentLoaded', () => rouletteApp.init());