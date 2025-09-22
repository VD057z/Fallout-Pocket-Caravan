class CaravanGame {
    constructor() {
        this.playerCaps = 1000;
        this.currentDifficulty = null;
        this.selectedCard = null;
        this.selectedCaravan = null;
        this.playerTurn = true;
        this.currentRound = 1;
        this.isInitialRound = true;
        
        this.initializeGame();
        this.bindEvents();
        this.showScreen('main-menu');
    }

    initializeGame() {
        // Создаем колоду карт
        this.createDeck();
        
        // Инициализируем караваны
        this.caravans = {
            player: [this.createCaravan(), this.createCaravan(), this.createCaravan()],
            opponent: [this.createCaravan(), this.createCaravan(), this.createCaravan()]
        };
        
        // Раздаем начальные карты
        this.hands = {
            player: [],
            opponent: []
        };
        
        this.dealInitialCards();
    }

    createDeck() {
        const suits = ['hearts', 'diamonds', 'clubs', 'spades'];
        const values = [
            { value: 1, name: 'Ace' }, { value: 2, name: '2' }, { value: 3, name: '3' },
            { value: 4, name: '4' }, { value: 5, name: '5' }, { value: 6, name: '6' },
            { value: 7, name: '7' }, { value: 8, name: '8' }, { value: 9, name: '9' },
            { value: 10, name: '10' }, { value: 0, name: 'Jack' }, { value: 0, name: 'Queen' },
            { value: 0, name: 'King' }
        ];

        this.deck = [];
        suits.forEach(suit => {
            values.forEach(card => {
                this.deck.push({ ...card, suit });
            });
        });

        // Добавляем джокеров
        this.deck.push({ value: 0, name: 'Joker', suit: null });
        this.deck.push({ value: 0, name: 'Joker', suit: null });

        this.shuffleDeck();
    }

    shuffleDeck() {
        for (let i = this.deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]];
        }
    }

    createCaravan() {
        return {
            cards: [],
            direction: null,
            suit: null,
            totalValue: 0
        };
    }

    dealInitialCards() {
        // Игрок и оппонент получают по 8 карт
        for (let i = 0; i < 8; i++) {
            if (this.deck.length > 0) {
                this.hands.player.push(this.deck.pop());
            }
            if (this.deck.length > 0) {
                this.hands.opponent.push(this.deck.pop());
            }
        }
    }

    bindEvents() {
        // Кнопки сложности
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const difficulty = e.target.closest('.difficulty-btn').dataset.difficulty;
                this.startGame(difficulty);
            });
        });

        // Кнопки меню
        document.getElementById('shop-btn').addEventListener('click', () => this.showScreen('shop-screen'));
        document.getElementById('deck-btn').addEventListener('click', () => this.showMessage('Функция в разработке'));
        document.getElementById('rules-btn').addEventListener('click', () => this.showScreen('rules-screen'));
        
        // Навигация
        document.getElementById('menu-btn').addEventListener('click', () => this.showScreen('main-menu'));
        document.getElementById('shop-back-btn').addEventListener('click', () => this.showScreen('main-menu'));
        document.getElementById('rules-back-btn').addEventListener('click', () => this.showScreen('main-menu'));
        
        // Игровые действия
        document.getElementById('discard-btn').addEventListener('click', () => this.discardCard());
        document.getElementById('end-turn-btn').addEventListener('click', () => this.endTurn());
        
        // Кнопки результата
        document.getElementById('play-again-btn').addEventListener('click', () => this.playAgain());
        document.getElementById('main-menu-btn').addEventListener('click', () => this.showScreen('main-menu'));
        
        // Магазин
        document.querySelector('.buy-btn').addEventListener('click', () => this.buyCard());
    }

    startGame(difficulty) {
        const difficulties = {
            'easy': { entryFee: 0, reward: 30 },
            'medium': { entryFee: 100, reward: 300 },
            'hard': { entryFee: 500, reward: 1400 },
            'very-hard': { entryFee: 1000, reward: 3000 }
        };

        const diff = difficulties[difficulty];
        
        if (this.playerCaps >= diff.entryFee) {
            this.playerCaps -= diff.entryFee;
            this.currentDifficulty = difficulty;
            this.initializeGame();
            this.showScreen('game-screen');
            this.updateGameDisplay();
            this.showMessage(`Игра началась! Сложность: ${this.getDifficultyName(difficulty)}`);
        } else {
            this.showMessage('Недостаточно крышек!');
        }
    }

    getDifficultyName(difficulty) {
        const names = {
            'easy': 'Простой',
            'medium': 'Средний',
            'hard': 'Сложный',
            'very-hard': 'Очень сложный'
        };
        return names[difficulty];
    }

    showScreen(screenName) {
        // Скрываем все экраны
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        
        // Показываем нужный экран
        document.getElementById(screenName).classList.add('active');
        
        // Обновляем отображение крышек
        this.updateCapsDisplay();
        
        if (screenName === 'game-screen') {
            this.updateGameDisplay();
        }
    }

    updateCapsDisplay() {
        document.querySelectorAll('#player-caps, #game-caps, #shop-caps').forEach(el => {
            el.textContent = this.playerCaps;
        });
    }

    updateGameDisplay() {
        // Обновляем информацию о игре
        document.getElementById('game-difficulty').textContent = this.getDifficultyName(this.currentDifficulty);
        document.getElementById('current-round').textContent = this.currentRound;

        // Отрисовываем караваны игрока
        this.renderCaravans('player');
        
        // Отрисовываем караваны оппонента
        this.renderCaravans('opponent');
        
        // Отрисовываем руку игрока
        this.renderPlayerHand();
    }

    renderCaravans(side) {
        const caravans = this.caravans[side];
        
        caravans.forEach((caravan, index) => {
            const caravanElement = document.getElementById(`${side}-caravan-${index + 1}`);
            const cardsContainer = caravanElement.querySelector('.caravan-cards');
            const infoElement = caravanElement.querySelector('.caravan-info');
            
            // Очищаем контейнер
            cardsContainer.innerHTML = '';
            
            // Добавляем карты
            caravan.cards.forEach(card => {
                const cardElement = this.createCardElement(card);
                cardsContainer.appendChild(cardElement);
            });
            
            // Обновляем информацию
            infoElement.textContent = `Очки: ${caravan.totalValue}`;
            
            // Подсвечиваем проданные караваны
            if (this.isCaravanSold(caravan)) {
                caravanElement.style.borderColor = '#4CAF50';
                caravanElement.style.background = 'rgba(76, 175, 80, 0.2)';
            } else {
                caravanElement.style.borderColor = '#FFD700';
                caravanElement.style.background = 'rgba(255, 255, 255, 0.1)';
            }
        });
    }

    renderPlayerHand() {
        const handContainer = document.getElementById('hand-cards');
        handContainer.innerHTML = '';
        
        this.hands.player.forEach((card, index) => {
            const cardElement = this.createCardElement(card);
            cardElement.addEventListener('click', () => this.selectCard(index));
            
            if (this.selectedCard === index) {
                cardElement.classList.add('selected');
            }
            
            handContainer.appendChild(cardElement);
        });
    }

    createCardElement(card) {
        const cardElement = document.createElement('div');
        cardElement.className = 'card';
        
        // Определяем цвет карты
        if (card.suit === 'hearts' || card.suit === 'diamonds') {
            cardElement.classList.add('red');
        } else {
            cardElement.classList.add('black');
        }
        
        let suitSymbol = '';
        switch (card.suit) {
            case 'hearts': suitSymbol = '♥'; break;
            case 'diamonds': suitSymbol = '♦'; break;
            case 'clubs': suitSymbol = '♣'; break;
            case 'spades': suitSymbol = '♠'; break;
        }
        
        if (card.name === 'Joker') {
            cardElement.innerHTML = `
                <div class="card-value">JOKER</div>
                <div class="card-center">★</div>
            `;
        } else {
            cardElement.innerHTML = `
                <div class="card-value">${card.name}</div>
                <div class="card-suit">${suitSymbol}</div>
                <div class="card-center">${card.value > 0 ? card.value : card.name.charAt(0)}</div>
            `;
        }
        
        return cardElement;
    }

    selectCard(cardIndex) {
        this.selectedCard = cardIndex;
        this.renderPlayerHand();
        this.showMessage(`Выбрана карта: ${this.hands.player[cardIndex].name}`);
        
        // Добавляем обработчики для караванов
        document.querySelectorAll('.player-side .caravan').forEach(caravan => {
            caravan.style.cursor = 'pointer';
            caravan.addEventListener('click', this.playCard.bind(this));
        });
    }

    playCard(e) {
        if (this.selectedCard === null) return;
        
        const caravanElement = e.currentTarget;
        const caravanIndex = parseInt(caravanElement.dataset.caravan) - 1;
        const card = this.hands.player[this.selectedCard];
        const caravan = this.caravans.player[caravanIndex];
        
        if (this.canPlayCard(card, caravan)) {
            // Добавляем карту в караван
            caravan.cards.push(card);
            this.hands.player.splice(this.selectedCard, 1);
            
            // Обновляем стоимость каравана
            this.updateCaravanValue(caravan);
            
            // Добираем карту
            if (this.deck.length > 0) {
                this.hands.player.push(this.deck.pop());
            }
            
            this.selectedCard = null;
            this.currentRound++;
            this.updateGameDisplay();
            this.showMessage(`Карта ${card.name} положена в караван ${caravanIndex + 1}`);
            
            // Проверяем победу
            this.checkWinCondition();
            
            // Убираем обработчики
            document.querySelectorAll('.player-side .caravan').forEach(caravan => {
                caravan.style.cursor = 'default';
                caravan.removeEventListener('click', this.playCard);
            });
        } else {
            this.showMessage('Нельзя положить эту карту в выбранный караван!');
        }
    }

    canPlayCard(card, caravan) {
        // Упрощенная проверка правил (полная реализация требует больше кода)
        if (caravan.cards.length === 0) return true;
        if (this.isInitialRound && caravan.cards.length < 2) return true;
        
        // Базовые проверки
        const lastCard = caravan.cards[caravan.cards.length - 1];
        if (lastCard.value === card.value) return false;
        
        return true;
    }

    updateCaravanValue(caravan) {
        caravan.totalValue = caravan.cards.reduce((sum, card) => {
            return sum + (card.value > 0 ? card.value : 0);
        }, 0);
    }

    isCaravanSold(caravan) {
        return caravan.totalValue >= 21 && caravan.totalValue <= 26;
    }

    discardCard() {
        if (this.selectedCard === null) {
            this.showMessage('Сначала выберите карту для сброса!');
            return;
        }
        
        const card = this.hands.player[this.selectedCard];
        this.hands.player.splice(this.selectedCard, 1);
        
        // Добираем карту
        if (this.deck.length > 0) {
            this.hands.player.push(this.deck.pop());
        }
        
        this.selectedCard = null;
        this.currentRound++;
        this.updateGameDisplay();
        this.showMessage(`Карта ${card.name} сброшена`);
    }

    endTurn() {
        this.playerTurn = false;
        this.showMessage('Ход завершен. Ход оппонента...');
        
        // Ход оппонента (упрощенный ИИ)
        setTimeout(() => {
            this.opponentTurn();
            this.playerTurn = true;
            this.updateGameDisplay();
            this.showMessage('Ваш ход!');
        }, 2000);
    }

    opponentTurn() {
        // Упрощенный ИИ оппонента
        this.caravans.opponent.forEach((caravan, index) => {
            if (caravan.cards.length < 3 && this.hands.opponent.length > 0) {
                const randomCardIndex = Math.floor(Math.random() * this.hands.opponent.length);
                const card = this.hands.opponent[randomCardIndex];
                
                if (this.canPlayCard(card, caravan)) {
                    caravan.cards.push(card);
                    this.hands.opponent.splice(randomCardIndex, 1);
                    this.updateCaravanValue(caravan);
                    
                    if (this.deck.length > 0) {
                        this.hands.opponent.push(this.deck.pop());
                    }
                }
            }
        });
        
        this.checkWinCondition();
    }

    checkWinCondition() {
        const playerSold = this.caravans.player.filter(caravan => this.isCaravanSold(caravan)).length;
        const opponentSold = this.caravans.opponent.filter(caravan => this.isCaravanSold(caravan)).length;
        
        if (playerSold >= 2) {
            this.endGame('player');
        } else if (opponentSold >= 2) {
            this.endGame('opponent');
        }
    }

    endGame(winner) {
        const difficulties = {
            'easy': { reward: 30 },
            'medium': { reward: 300 },
            'hard': { reward: 1400 },
            'very-hard': { reward: 3000 }
        };
        
        const reward = difficulties[this.currentDifficulty].reward;
        
        if (winner === 'player') {
            this.playerCaps += reward;
            document.getElementById('result-title').textContent = 'ПОБЕДА!';
            document.getElementById('result-message').textContent = `Вы выиграли ${reward} крышек!`;
        } else {
            document.getElementById('result-title').textContent = 'ПОРАЖЕНИЕ';
            document.getElementById('result-message').textContent = 'Попробуйте еще раз!';
        }
        
        this.showScreen('result-screen');
    }

    playAgain() {
        this.initializeGame();
        this.showScreen('game-screen');
        this.updateGameDisplay();
    }

    buyCard() {
        if (this.playerCaps >= 100) {
            this.playerCaps -= 100;
            
            // Добавляем случайную карту в коллекцию (упрощенно)
            this.showMessage('Карта куплена! (В демо-версии карты не добавляются)');
            this.updateCapsDisplay();
        } else {
            this.showMessage('Недостаточно крышек!');
        }
    }

    showMessage(message) {
        const messageBox = document.getElementById('message-box');
        messageBox.textContent = message;
        messageBox.style.display = 'block';
        
        setTimeout(() => {
            messageBox.style.display = 'none';
        }, 3000);
    }
}

// Запуск игры при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    window.game = new CaravanGame();
});