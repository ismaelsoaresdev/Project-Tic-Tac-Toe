const GameGrid = (function() {
  let grid = ["", "", "", "", "", "", "", "", ""];

  const getGrid = () => grid;

  const placeMarker = (index, marker) => {
    if (grid[index] === "") {
      grid[index] = marker;
      return true; 
    }
    return false; 
  };

  const resetGrid = () => {
    for (let i = 0; i < 9; i++) grid[i] = "";
  };

  return { getGrid, placeMarker, resetGrid };
})();

const createPlayer = (name, marker) => {
  return { name, marker };
};

const GameController = (function() {
  let p1 = createPlayer("", "X");
  let p2 = createPlayer("", "O");
  let gameStarted = false;
  let gameStatus = "waitingStart"; 

  const winConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];

  const startGame = (name1, name2) => {
    if (name1.trim() === "" || name2.trim() === "") return false;
    p1.name = name1;
    p2.name = name2;
    gameStarted = true;
    gameStatus = "waitingPlayer1";
    return true;
  };

  const checkWin = () => {
    const currentGrid = GameGrid.getGrid();
    return winConditions.some(combination => {
      const [a, b, c] = combination;
      return (
        currentGrid[a] !== "" &&
        currentGrid[a] === currentGrid[b] &&
        currentGrid[a] === currentGrid[c]
      );
    });
  };

  const checkTie = () => !GameGrid.getGrid().includes("");

  const playTurn = (index) => {
    if (!gameStarted || gameStatus.includes("won") || gameStatus === "draw") return;

    const currentMarker = (gameStatus === "waitingPlayer1") ? p1.marker : p2.marker;

    if (GameGrid.placeMarker(index, currentMarker)) {
      if (checkWin()) {
        gameStatus = (gameStatus === "waitingPlayer1") ? "player1won" : "player2won";
      } else if (checkTie()) {
        gameStatus = "draw";
      } else {
        gameStatus = (gameStatus === "waitingPlayer1") ? "waitingPlayer2" : "waitingPlayer1";
      }
    }
  };

  const restartGame = () => {
    GameGrid.resetGrid();
    if (gameStarted) gameStatus = "waitingPlayer1";
  };

  return { 
    playTurn, 
    restartGame, 
    startGame,
    getStatus: () => gameStatus,
    getPlayers: () => ({p1, p2}),
    isStarted: () => gameStarted
  };
})();

const DisplayController = (function() {
  const cells = document.querySelectorAll(".cell"); 
  const statusDisplay = document.querySelector("#status-text");
  const restartBtn = document.querySelector("#restart-btn");
  const startBtn = document.querySelector("#start-btn");
  const p1Input = document.querySelector("#p1-name");
  const p2Input = document.querySelector("#p2-name");

  const updateScreen = () => {
    const grid = GameGrid.getGrid();
    const { p1, p2 } = GameController.getPlayers();
    const status = GameController.getStatus();
    
    cells.forEach((cell, i) => cell.textContent = grid[i]);
    
    if (status === "waitingStart") statusDisplay.textContent = "Please enter names to start";
    else if (status === "waitingPlayer1") statusDisplay.textContent = `${p1.name}'s Turn (X)`;
    else if (status === "waitingPlayer2") statusDisplay.textContent = `${p2.name}'s Turn (O)`;
    else if (status === "player1won") statusDisplay.textContent = `WINNER: ${p1.name}!`;
    else if (status === "player2won") statusDisplay.textContent = `WINNER: ${p2.name}!`;
    else if (status === "draw") statusDisplay.textContent = "It's a Draw!";
  };

  cells.forEach((cell, index) => {
    cell.addEventListener("click", () => {
      GameController.playTurn(index);
      updateScreen();
    });
  });

  startBtn.addEventListener("click", () => {
    if (GameController.startGame(p1Input.value, p2Input.value)) {
      GameController.restartGame();
      updateScreen();
    } else {
      alert("Both players must enter a name!");
    }
  });

  restartBtn.addEventListener("click", () => {
    GameController.restartGame();
    updateScreen();
  });

  updateScreen();
})();
