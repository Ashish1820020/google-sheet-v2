// so as i am geeting the issue is as i using the rowas and column array i am jsut putting the cells in the 
export interface VisibleResult {
  visible: number[];
}

export interface CanvasSizes {
  width: number;
  height: number;
  rowHeight: number;
  colWidth: number;
  headerRowHeight: number;
  headerColWidth: number;
}

export interface ScrollState {
  startRow: number;   // first visible row index
  startCol: number;   // first visible col index
  offsetX: number;    // pixel offset inside the first visible column
  offsetY: number;    // pixel offset inside the first visible row
}

export type CharacterCodeFn = (_: number) => string;

export const calculateRowAndColToDisplay = (
  cellSize: number,
  canvasSize: number,
  headerSize: number,
  startIndex: number = 0,
  maxCount: number = Number.POSITIVE_INFINITY,
): VisibleResult => {
  const visible: number[] = [];

  const available = canvasSize - headerSize;
  if (available <= 0) return { visible };

  // How many cells can we show in the viewport (+1 buffer for partial cell)
  const cellsFit = Math.ceil(available / cellSize) + 1;
  const clampedCount = Math.max(
    0,
    Math.min(maxCount - startIndex, cellsFit),
  );

  for (let i = 0; i < clampedCount; i++) {
    visible.push(startIndex + i);
  }

  return { visible };
};

export const getCharacterCode = (index: number): string => {
  let code = '';
  let n = index;

  while (n >= 0) {
    code = String.fromCharCode((n % 26) + 65) + code;
    n = Math.floor(n / 26) - 1;
  }
  return code;
};

export function drawGrid(
  ctx: CanvasRenderingContext2D,
  visibleRows: number[],
  visibleCols: number[],
  sizes: CanvasSizes,
  scroll?: Partial<ScrollState>,
) {
  const {
    rowHeight,
    colWidth,
    headerRowHeight,
    headerColWidth,
    width,
    height,
  } = sizes;

  const {
    startRow = 0,
    startCol = 0,
    offsetX = 0,
    offsetY = 0,
  } = scroll ?? {};

  ctx.strokeStyle = '#e0e0e0';

  // Horizontal lines (content area)
  visibleRows.forEach((rowIndex) => {
    const relRow = rowIndex - startRow;
    const y = headerRowHeight - offsetY + relRow * rowHeight;

    if (y < headerRowHeight || y > height) return;

    ctx.beginPath();
    ctx.moveTo(headerColWidth, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  });

  // Vertical lines (content area)
  visibleCols.forEach((colIndex) => {
    const relCol = colIndex - startCol;
    const x = headerColWidth - offsetX + relCol * colWidth;

    if (x < headerColWidth || x > width) return;

    ctx.beginPath();
    ctx.moveTo(x, headerRowHeight);
    ctx.lineTo(x, height);
    ctx.stroke();
  });
}

export function drawHeaders(
  ctx: CanvasRenderingContext2D,
  visibleRows: number[],
  visibleCols: number[],
  sizes: CanvasSizes,
  scroll: Partial<ScrollState> | undefined,
  getCharacterCodeFn: CharacterCodeFn,
) {
  const {
    rowHeight,
    colWidth,
    headerRowHeight,
    headerColWidth,
  } = sizes;

  const {
    startRow = 0,
    startCol = 0,
    offsetX = 0,
    offsetY = 0,
  } = scroll ?? {};

  ctx.fillStyle = '#000';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '13px sans-serif';

  // Row numbers (left header)
  visibleRows.forEach((rowIndex) => {
    const relRow = rowIndex - startRow;
    const centerY =
      headerRowHeight - offsetY + relRow * rowHeight + rowHeight / 2;

    ctx.fillText(String(rowIndex + 1), headerColWidth / 2, centerY);
  });

  // Column letters (top header)
  visibleCols.forEach((colIndex) => {
    const relCol = colIndex - startCol;
    const centerX =
      headerColWidth -
      offsetX +
      relCol * colWidth +
      colWidth / 2;

    ctx.fillText(getCharacterCodeFn(colIndex), centerX, headerRowHeight / 2);
  });
}

export function drawHeaderAreas(ctx: CanvasRenderingContext2D, sizes: CanvasSizes) {
  const {
    width,
    height,
    headerRowHeight,
    headerColWidth,
  } = sizes;

  // Full background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  // Row header background
  ctx.fillStyle = '#f8f9fa';
  ctx.fillRect(0, 0, headerColWidth, height);

  // Column header background
  ctx.fillRect(0, 0, width, headerRowHeight);
}

export function drawHeaderBorders(
  ctx: CanvasRenderingContext2D,
  visibleRows: number[],
  visibleCols: number[],
  sizes: CanvasSizes,
  scroll?: Partial<ScrollState>,
) {
  const {
    rowHeight,
    colWidth,
    headerRowHeight,
    headerColWidth,
    width,
    height,
  } = sizes;

  const {
    startRow = 0,
    startCol = 0,
    offsetX = 0,
    offsetY = 0,
  } = scroll ?? {};

  ctx.strokeStyle = '#d0d0d0';

  // Horizontal lines inside row header area (left)
  visibleRows.forEach((rowIndex) => {
    const relRow = rowIndex - startRow;
    const y = headerRowHeight - offsetY + relRow * rowHeight;

    if (y < headerRowHeight || y > height) return;

    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(headerColWidth, y);
    ctx.stroke();
  });

  // Vertical lines inside column header area (top)
  visibleCols.forEach((colIndex) => {
    const relCol = colIndex - startCol;
    const x = headerColWidth - offsetX + relCol * colWidth;

    if (x < headerColWidth || x > width) return;

    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, headerRowHeight);
    ctx.stroke();
  });

  // Bottom border of column header
  ctx.beginPath();
  ctx.moveTo(0, headerRowHeight);
  ctx.lineTo(width, headerRowHeight);
  ctx.stroke();

  // Right border of row header
  ctx.beginPath();
  ctx.moveTo(headerColWidth, 0);
  ctx.lineTo(headerColWidth, height);
  ctx.stroke();
}
