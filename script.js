class Minesweeper {
    constructor() {
        this.difficulties = {
            easy: { rows: 9, cols: 9, mines: 10 },
            medium: { rows: 16, cols: 16, mines: 40 },
            hard: { rows: 16, cols: 30, mines: 99 }
        };
        
        this.currentDifficulty = 'medium';
        this.board = [];
        this.minePositions = [];
        this.revealedCount = 0;
        this.flaggedCount = 0;
        this.gameOver = false;
        this.gameWon = false;
        this.firstClick = true;
        this.timer = 0;
        this.timerInterval = null;
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.startNewGame();
    }
    
    bindEvents() {
        document.getElementById('difficulty').addEventListener('change', (e) => {
            this.currentDifficulty = e.target.value;
            this.startNewGame();
        });
        
        document.getElementById('restart').addEventListener('click', () => {
            this.startNewGame();
        });
    }
    
    startNewGame() {
        const config = this.difficulties[this.currentDifficulty];
        this.rows = config.rows;
        this.cols = config.cols;
        this.totalMines = config.mines;
        
        this.board = [];
        this.minePositions = [];
        this.revealedCount = 0;
        this.flaggedCount = 0;
        this.gameOver = false;
        this.gameWon = false;
        this.firstClick = true;
        
        this.stopTimer();
        this.timer = 0;
        document.getElementById('time').textContent = '0';
        document.getElementById('game-status').textContent = '';
        document.getElementById('game-status').className = 'game-status';
        
        this.createBoard();
        this.renderBoard();
        this.updateMinesCount();
    }
    
    createBoard() {
        for (let i = 0; i < this.rows; i++) {
            this.board[i] = [];
            for (let j = 0; j < this.cols; j++) {
                this.board[i][j] = {
                    isMine: false,
                    isRevealed: false,
                    isFlagged: false,
                    neighborMines: 0
                };
            }
        }
    }
    
    placeMines(firstRow, firstCol) {
        this.minePositions = [];
        let minesPlaced = 0;
        
        while (minesPlaced < this.totalMines) {
            const row = Math.floor(Math.random() * this.rows);
            const col = Math.floor(Math.random() * this.cols);
            
            if (!this.board[row][col].isMine && 
                !(row === firstRow && col === firstCol) &&
                !this.isInSafeZone(row, col, firstRow, firstCol)) {
                this.board[row][col].isMine = true;
                this.minePositions.push([row, col]);
                minesPlaced++;
            }
        }
        
        this.calculateNeighborMines();
    }
    
    isInSafeZone(row, col, firstRow, firstCol) {
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                if (row === firstRow + i && col === firstCol + j) {
                    return true;
                }
            }
        }
        return false;
    }
    
    calculateNeighborMines() {
        for (let i = 0; i < this.rows; i++) {
            for (let j = 0; j < this.cols; j++) {
                if (!this.board[i][j].isMine) {
                    this.board[i][j].neighborMines = this.countNeighborMines(i, j);
                }
            }
        }
    }
    
    countNeighborMines(row, col) {
        let count = 0;
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                const newRow = row + i;
                const newCol = col + j;
                if (this.isValidCell(newRow, newCol) && this.board[newRow][newCol].isMine) {
                    count++;
                }
            }
        }
        return count;
    }
    
    isValidCell(row, col) {
        return row >= 0 && row < this.rows && col >= 0 && col < this.cols;
    }
    
    renderBoard() {
        const gameBoard = document.getElementById('game-board');
        gameBoard.innerHTML = '';
        gameBoard.style.gridTemplateColumns = `repeat(${this.cols}, 35px)`;
        
        for (let i = 0; i < this.rows; i++) {
            for (let j = 0; j < this.cols; j++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = i;
                cell.dataset.col = j;
                
                cell.addEventListener('click', (e) => this.handleCellClick(e));
                cell.addEventListener('contextmenu', (e) => this.handleRightClick(e));
                
                gameBoard.appendChild(cell);
            }
        }
    }
    
    handleCellClick(e) {
        if (this.gameOver || this.gameWon) return;
        
        const row = parseInt(e.target.dataset.row);
        const col = parseInt(e.target.dataset.col);
        
        if (this.board[row][col].isFlagged || this.board[row][col].isRevealed) return;
        
        if (this.firstClick) {
            this.firstClick = false;
            this.placeMines(row, col);
            this.startTimer();
        }
        
        this.revealCell(row, col);
    }
    
    handleRightClick(e) {
        e.preventDefault();
        
        if (this.gameOver || this.gameWon) return;
        
        const row = parseInt(e.target.dataset.row);
        const col = parseInt(e.target.dataset.col);
        
        if (this.board[row][col].isRevealed) return;
        
        this.toggleFlag(row, col);
    }
    
    toggleFlag(row, col) {
        const cell = this.board[row][col];
        const cellElement = this.getCellElement(row, col);
        
        if (cell.isFlagged) {
            cell.isFlagged = false;
            cellElement.classList.remove('flagged');
            this.flaggedCount--;
        } else {
            cell.isFlagged = true;
            cellElement.classList.add('flagged');
            this.flaggedCount++;
        }
        
        this.updateMinesCount();
    }
    
    revealCell(row, col) {
        const cell = this.board[row][col];
        
        if (cell.isRevealed || cell.isFlagged) return;
        
        cell.isRevealed = true;
        this.revealedCount++;
        
        const cellElement = this.getCellElement(row, col);
        cellElement.classList.add('revealed');
        cellElement.classList.remove('flagged');
        
        if (cell.isMine) {
            this.gameOver = true;
            cellElement.classList.add('mine');
            cellElement.textContent = '💣';
            this.revealAllMines();
            this.stopTimer();
            document.getElementById('game-status').textContent = '游戏结束！你踩到地雷了！';
            document.getElementById('game-status').className = 'game-status lose';
            return;
        }
        
        if (cell.neighborMines > 0) {
            cellElement.textContent = cell.neighborMines;
            cellElement.classList.add(`number-${cell.neighborMines}`);
        } else {
            this.revealNeighbors(row, col);
        }
        
        this.checkWin();
    }
    
    revealNeighbors(row, col) {
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                const newRow = row + i;
                const newCol = col + j;
                if (this.isValidCell(newRow, newCol)) {
                    this.revealCell(newRow, newCol);
                }
            }
        }
    }
    
    revealAllMines() {
        for (let i = 0; i < this.rows; i++) {
            for (let j = 0; j < this.cols; j++) {
                if (this.board[i][j].isMine) {
                    const cellElement = this.getCellElement(i, j);
                    cellElement.classList.add('revealed', 'mine');
                    cellElement.textContent = '💣';
                }
            }
        }
    }
    
    checkWin() {
        const totalSafeCells = this.rows * this.cols - this.totalMines;
        if (this.revealedCount === totalSafeCells) {
            this.gameWon = true;
            this.stopTimer();
            document.getElementById('game-status').textContent = '恭喜你！你赢了！';
            document.getElementById('game-status').className = 'game-status win';
            this.flagAllMines();
        }
    }
    
    flagAllMines() {
        for (let i = 0; i < this.rows; i++) {
            for (let j = 0; j < this.cols; j++) {
                if (this.board[i][j].isMine && !this.board[i][j].isFlagged) {
                    this.board[i][j].isFlagged = true;
                    const cellElement = this.getCellElement(i, j);
                    cellElement.classList.add('flagged');
                }
            }
        }
        this.updateMinesCount();
    }
    
    getCellElement(row, col) {
        return document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
    }
    
    updateMinesCount() {
        const remaining = this.totalMines - this.flaggedCount;
        document.getElementById('mines-left').textContent = remaining;
    }
    
    startTimer() {
        this.timerInterval = setInterval(() => {
            this.timer++;
            document.getElementById('time').textContent = this.timer;
        }, 1000);
    }
    
    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }
}

// 初始化游戏
window.addEventListener('DOMContentLoaded', () => {
    new Minesweeper();
});