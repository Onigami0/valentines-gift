document.addEventListener('DOMContentLoaded', () => {
    // Stage Management
    const stages = {
        1: document.getElementById('stage1'),
        2: document.getElementById('stage2'),
        3: document.getElementById('stage3')
    };

    function switchStage(from, to) {
        stages[from].classList.remove('active');
        setTimeout(() => {
            stages[to].classList.remove('hidden');
            stages[to].classList.add('active');
        }, 600);
    }

    // --- STAGE 1: CARD GAME ---
    const cards = document.querySelectorAll('.card');
    const msg1 = document.getElementById('message1');
    let correctCardIndex = Math.floor(Math.random() * 3);
    let totalAttempts = 0;
    const maxAttempts = 3;
    let isResetting = false;

    function resetCards() {
        cards.forEach(c => {
            c.classList.remove('flipped');
            c.style.transform = '';
            c.style.boxShadow = '';
            c.style.pointerEvents = 'auto'; // Re-enable clicks
        });
        correctCardIndex = Math.floor(Math.random() * 3); // reshuffle!
        isResetting = false;
    }

    cards.forEach((card, index) => {
        card.addEventListener('click', () => {
            if (isResetting || card.classList.contains('flipped')) return;

            card.classList.add('flipped');

            if (index === correctCardIndex) {
                // Correct card chosen
                const back = card.querySelector('.card-back');
                back.innerHTML = '❤️';
                back.style.color = '#e31b4b';
                back.style.fontSize = '3rem';
                back.style.boxShadow = 'inset 0 0 20px rgba(227, 27, 75, 0.5)';

                msg1.innerHTML = "Kalbin seni doğruya götürdü... <br><span style='font-size:0.9rem'>Aferin güzelim.</span>";
                msg1.classList.remove('hidden');
                isResetting = true; // Block others

                setTimeout(() => {
                    switchStage(1, 2);
                    initPuzzle();
                }, 2500);
            } else {
                // Wrong card
                totalAttempts++;
                card.querySelector('.card-back').innerHTML = '💔';
                isResetting = true; // disable clicks during animation

                if (totalAttempts >= maxAttempts) {
                    // Force the correct card to reveal itself
                    msg1.innerHTML = "Sana biraz kopya vereyim... <br>Gözünü dört aç!";
                    msg1.classList.remove('hidden');

                    setTimeout(() => {
                        resetCards();
                        isResetting = true; // block interaction while revealing
                        cards[correctCardIndex].classList.add('flipped');

                        const correctBack = cards[correctCardIndex].querySelector('.card-back');
                        correctBack.innerHTML = '❤️';
                        correctBack.style.color = '#e31b4b';
                        correctBack.style.fontSize = '3rem';

                        cards[correctCardIndex].style.transform = 'scale(1.1) translateY(-10px)';
                        cards[correctCardIndex].style.boxShadow = '0 15px 30px rgba(227, 27, 75, 0.6)';

                        setTimeout(() => {
                            msg1.innerHTML = "Şimdi görebildin mi? Hadi devam edelim.";
                            setTimeout(() => {
                                switchStage(1, 2);
                                initPuzzle();
                            }, 3000);
                        }, 1000);
                    }, 1500);

                } else {
                    msg1.innerHTML = `Höğğ kaybettin baştan seç <br><span style='font-size:0.8rem; color:#888;'>(Kalan deneme: ${maxAttempts - totalAttempts})</span>`;
                    msg1.classList.remove('hidden');
                    msg1.classList.add('shake');

                    setTimeout(() => {
                        msg1.classList.remove('shake');
                        setTimeout(() => {
                            resetCards();
                            msg1.classList.add('hidden');
                        }, 500);
                    }, 1000);
                }
            }
        });
    });

    // --- STAGE 2: PUZZLE ---
    const puzzleContainer = document.getElementById('puzzle-container');
    const msg2 = document.getElementById('message2');
    const nextBtn = document.getElementById('next-stage-btn');

    const gridSize = 3; // 3x3 puzzle
    let pieces = [];
    let selectedPiece = null;

    function initPuzzle() {
        if (puzzleContainer.innerHTML !== "") return; // already init

        // Assuming image is 300x300 for simplicity
        const pieceSize = 100; // 300 / 3

        let positions = [];
        for (let i = 0; i < gridSize * gridSize; i++) {
            positions.push(i);
        }

        // Shuffle the positions to scramble the puzzle
        positions.sort(() => Math.random() - 0.5);

        for (let i = 0; i < gridSize * gridSize; i++) {
            const piece = document.createElement('div');
            piece.classList.add('puzzle-piece');

            const originalRow = Math.floor(i / gridSize);
            const originalCol = i % gridSize;

            piece.dataset.index = i; // original correct index

            // Set background position to map to original image slice
            piece.style.backgroundPosition = `-${originalCol * pieceSize}px -${originalRow * pieceSize}px`;

            let currentPos = positions[i];

            pieces.push({
                element: piece,
                currentIndex: currentPos,
                correctIndex: i
            });

            // Handle click to swap
            piece.addEventListener('click', () => handlePieceClick(piece));
            puzzleContainer.appendChild(piece);
        }

        renderPuzzle();
    }

    function renderPuzzle() {
        // Clear DOM, re-append in order of currentIndex
        const sortedPieces = [...pieces].sort((a, b) => a.currentIndex - b.currentIndex);
        puzzleContainer.innerHTML = '';
        sortedPieces.forEach(p => {
            puzzleContainer.appendChild(p.element);

            // Re-bind just in case, or element maintains it. It maintains.
            p.element.className = 'puzzle-piece';
            if (p.currentIndex === p.correctIndex) {
                // optionally add a tiny "correct" flash, but we keep it subtle
            }
        });
        checkPuzzleCompletion();
    }

    function handlePieceClick(element) {
        const pieceObj = pieces.find(p => p.element === element);

        if (!selectedPiece) {
            selectedPiece = pieceObj;
            element.classList.add('selected');
        } else {
            // Swap
            const tempIndex = selectedPiece.currentIndex;
            selectedPiece.currentIndex = pieceObj.currentIndex;
            pieceObj.currentIndex = tempIndex;

            selectedPiece.element.classList.remove('selected');
            selectedPiece = null;

            renderPuzzle();
        }
    }

    function checkPuzzleCompletion() {
        const isComplete = pieces.every(p => p.currentIndex === p.correctIndex);
        if (isComplete && pieces.length > 0) {
            puzzleContainer.classList.add('completed');
            msg2.classList.remove('hidden');
            msg2.style.animation = 'fadeIn 2s ease-out forwards';

            setTimeout(() => {
                nextBtn.classList.remove('hidden');
            }, 3000);
        }
    }

    nextBtn.addEventListener('click', () => {
        switchStage(2, 3);
        finishGame();
    });

    // --- STAGE 3: FINALE ---
    const finalCard = document.getElementById('final-card');

    function finishGame() {
        setTimeout(() => {
            finalCard.classList.add('show');
            // Trigger flower animation
            const flower = document.createElement('div');
            flower.classList.add('flower-bloom');
            document.getElementById('flower-container').appendChild(flower);
        }, 800);
    }
});
