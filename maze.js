/**
 * Maze Generator using Recursive Backtracking (DFS)
 * Generates a perfect maze (exactly one path between any two cells)
 */
class MazeGenerator {
    constructor(cols, rows) {
        this.cols = cols;
        this.rows = rows;
        // Each cell has 4 walls: [top, right, bottom, left]
        this.grid = [];
        this.visited = [];
    }

    generate() {
        // Initialize grid
        this.grid = [];
        this.visited = [];
        for (let y = 0; y < this.rows; y++) {
            this.grid[y] = [];
            this.visited[y] = [];
            for (let x = 0; x < this.cols; x++) {
                this.grid[y][x] = [true, true, true, true]; // top, right, bottom, left
                this.visited[y][x] = false;
            }
        }

        // DFS iterative to avoid stack overflow
        const stack = [];
        const startX = 0, startY = 0;
        this.visited[startY][startX] = true;
        stack.push([startX, startY]);

        while (stack.length > 0) {
            const [cx, cy] = stack[stack.length - 1];
            const neighbors = this._getUnvisitedNeighbors(cx, cy);

            if (neighbors.length === 0) {
                stack.pop();
            } else {
                const [nx, ny, dir] = neighbors[Math.floor(Math.random() * neighbors.length)];
                this._removeWall(cx, cy, nx, ny, dir);
                this.visited[ny][nx] = true;
                stack.push([nx, ny]);
            }
        }

        return this.grid;
    }

    _getUnvisitedNeighbors(x, y) {
        const neighbors = [];
        // top
        if (y > 0 && !this.visited[y - 1][x]) neighbors.push([x, y - 1, 0]);
        // right
        if (x < this.cols - 1 && !this.visited[y][x + 1]) neighbors.push([x + 1, y, 1]);
        // bottom
        if (y < this.rows - 1 && !this.visited[y + 1][x]) neighbors.push([x, y + 1, 2]);
        // left
        if (x > 0 && !this.visited[y][x - 1]) neighbors.push([x - 1, y, 3]);
        return neighbors;
    }

    _removeWall(cx, cy, nx, ny, dir) {
        // dir: 0=top, 1=right, 2=bottom, 3=left
        const opposite = [2, 3, 0, 1];
        this.grid[cy][cx][dir] = false;
        this.grid[ny][nx][opposite[dir]] = false;
    }

    /**
     * Convert grid to a 2D tile map
     * Each cell becomes a 3x3 block in the tile map
     * 1 = wall, 0 = path
     */
    toTileMap() {
        const mapW = this.cols * 2 + 1;
        const mapH = this.rows * 2 + 1;
        const map = [];

        // Fill with walls
        for (let y = 0; y < mapH; y++) {
            map[y] = [];
            for (let x = 0; x < mapW; x++) {
                map[y][x] = 1;
            }
        }

        // Carve paths
        for (let cy = 0; cy < this.rows; cy++) {
            for (let cx = 0; cx < this.cols; cx++) {
                const mx = cx * 2 + 1;
                const my = cy * 2 + 1;
                map[my][mx] = 0; // cell center

                const walls = this.grid[cy][cx];
                if (!walls[0]) map[my - 1][mx] = 0; // top open
                if (!walls[1]) map[my][mx + 1] = 0; // right open
                if (!walls[2]) map[my + 1][mx] = 0; // bottom open
                if (!walls[3]) map[my][mx - 1] = 0; // left open
            }
        }

        return map;
    }
}
