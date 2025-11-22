export const calculateRowAndColToDisplay = (size, display, offset) => {
    const visible = [];
    const startPoints = [];
    const endPoints = [];

    let startPoint = offset;
    let cellNo = 0;

    while (startPoint < display) {
        visible.push(cellNo);
        startPoints.push(startPoint);
        startPoint += size;
        endPoints.push(startPoint);
        cellNo++;
    }
    
    return {visible};
    
}

export const getCharacterCode = (index) => {
    let code = '';
    while (index >= 0) {
        code = String.fromCharCode((index % 26) + 65) + code;
        index = Math.floor(index / 26) - 1;
    }
    return code;
}


export function drawGrid(ctx, visibleRows, visibleCols, sizes) {
    const { rowHeight, colWidth, headerRowHeight, headerColWidth, width, height } = sizes;

    ctx.strokeStyle = '#e0e0e0';

    // Horizontal lines
    visibleRows.forEach(rowIndex => {
        const y = rowIndex * rowHeight + headerRowHeight;
        ctx.beginPath();
        ctx.moveTo(headerColWidth, y);
        ctx.lineTo(width, y);
        ctx.stroke();
    });

    // Vertical lines
    visibleCols.forEach(colIndex => {
        const x = colIndex * colWidth + headerColWidth;
        ctx.beginPath();
        ctx.moveTo(x, headerRowHeight);
        ctx.lineTo(x, height);
        ctx.stroke();
    });
}


export function drawHeaders(ctx, visibleRows, visibleCols, sizes, getCharacterCode) {
    const { rowHeight, colWidth, headerRowHeight, headerColWidth } = sizes;

    ctx.fillStyle = '#000';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '13px sans-serif';

    // Row numbers
    visibleRows.forEach(rowIndex => {
        const x = headerColWidth / 2;
        const y = headerRowHeight + rowHeight * rowIndex + rowHeight / 2;

        ctx.fillText(rowIndex + 1, x, y);
    });

    // Column letters
    visibleCols.forEach(colIndex => {
        const y = headerRowHeight / 2;
        const x = headerColWidth + colWidth * colIndex + colWidth / 2;

        ctx.fillText(getCharacterCode(colIndex), x, y);
    });
}


export function drawHeaderAreas(ctx, sizes) {
    const { width, height, headerRowHeight, headerColWidth } = sizes;

    ctx.fillStyle = '#f8f9fa';

    // Row header background
    ctx.fillRect(0, 0, headerColWidth, height);

    // Column header background
    ctx.fillRect(0, 0, width, headerRowHeight);

    ctx.strokeStyle = '#e2e3e3';
}

export function drawHeaderBorders(ctx, visibleRows, visibleCols, sizes) {
    const { rowHeight, colWidth, headerRowHeight, headerColWidth } = sizes;

    ctx.strokeStyle = "#d0d0d0";

    // Horizontal lines inside row header area
    visibleRows.forEach(rowIndex => {
        const y = headerRowHeight + rowIndex * rowHeight;

        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(headerColWidth, y);
        ctx.stroke();
    });

    // Vertical lines inside column header area
    visibleCols.forEach(colIndex => {
        const x = headerColWidth + colIndex * colWidth;

        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, headerRowHeight);
        ctx.stroke();
    });

    // Border around top header row
    ctx.beginPath();
    ctx.moveTo(0, headerRowHeight);
    ctx.lineTo(headerColWidth + visibleCols.length * colWidth, headerRowHeight);
    ctx.stroke();

    // Border around left header col
    ctx.beginPath();
    ctx.moveTo(headerColWidth, 0);
    ctx.lineTo(headerColWidth, headerRowHeight + visibleRows.length * rowHeight);
    ctx.stroke();
}
