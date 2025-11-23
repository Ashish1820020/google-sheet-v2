import { useCallback, useEffect, useRef, useState, type ReactElement } from 'react';

import {
    DEFAULT_ROW_HEIGHT,
    DEFAULT_COL_WIDTH,
    HEADER_COL_WIDTH,
    HEADER_ROW_HEIGHT,
} from '../../models/sheet.constant';

import {
    calculateRowAndColToDisplay,
    getCharacterCode,
    drawGrid,
    drawHeaders,
    drawHeaderAreas,
    drawHeaderBorders
} from '../../utils/canvas';




function Sheet(): ReactElement {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    const [isCopyingCell, setIsCopyingCell] = useState<boolean>(false);
    const [copyCellPosition, setCopyCellPosition] = useState<{ startRow: number, startCol: number, endRow: number, endCol: number } | null>({
        startRow: -1, startCol: -1, endRow: -1, endCol: -1
    });
    const [maxScroll, setMaxScroll] = useState({
        maxScrollX: 10000,
        maxScrollY: 10000,
    });
    const [canvasSize, setCanvasSize] = useState({
        width: window.innerWidth,
        height: window.innerHeight,
    });
    const [scrollOffset, setScrollOffset] = useState({
        startRow: 0,
        startCol: 0,
        offsetX: 0,
        offsetY: 0,
    });

    // Scroll handler
    const onScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
        const scrollLeft = e.currentTarget.scrollLeft;
        const scrollTop = e.currentTarget.scrollTop;

        const startCol = Math.floor(scrollLeft / DEFAULT_COL_WIDTH);
        const startRow = Math.floor(scrollTop / DEFAULT_ROW_HEIGHT);

        setScrollOffset({
            startRow,
            startCol,
            offsetX: scrollLeft % DEFAULT_COL_WIDTH,
            offsetY: scrollTop % DEFAULT_ROW_HEIGHT,
        });
        // console.log('scrollLeft, scrollTop', startRow, startCol);

        const newMaxScroll = {
            ...maxScroll
        }

        if (maxScroll.maxScrollX / scrollLeft < 1) {
            newMaxScroll.maxScrollX *= 1.5;
        }
        if (maxScroll.maxScrollY / scrollTop < 1) {
            newMaxScroll.maxScrollY *= 1.5;
        }
        setMaxScroll({ ...newMaxScroll })
    }, [maxScroll]);

    const getCellFromMouse = useCallback((event: React.MouseEvent<HTMLDivElement>) =>{
        const rect = canvasRef.current!.getBoundingClientRect();

        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        // Remove header areas
        const colPx = x - HEADER_COL_WIDTH + scrollOffset.offsetX;
        const rowPx = y - HEADER_ROW_HEIGHT + scrollOffset.offsetY;

        const col = scrollOffset.startCol + Math.floor(colPx / DEFAULT_COL_WIDTH);
        const row = scrollOffset.startRow + Math.floor(rowPx / DEFAULT_ROW_HEIGHT);

        return { row, col };
    }, [scrollOffset.offsetX, scrollOffset.offsetY, scrollOffset.startCol, scrollOffset.startRow]);

    const drawSelection = useCallback((ctx: CanvasRenderingContext2D) => {
        if (!copyCellPosition || (
            copyCellPosition.startRow === -1 || copyCellPosition.startCol ===-1  || 
            copyCellPosition.endRow === -1 || copyCellPosition.endCol === -1
        )) return;

        const minRow = Math.min(copyCellPosition.startRow, copyCellPosition.endRow);
        const maxRow = Math.max(copyCellPosition.startRow, copyCellPosition.endRow);
        const minCol = Math.min(copyCellPosition.startCol, copyCellPosition.endCol);
        const maxCol = Math.max(copyCellPosition.startCol, copyCellPosition.endCol);

        const x1 =
            HEADER_COL_WIDTH +
            (minCol - scrollOffset.startCol) * DEFAULT_COL_WIDTH -
            scrollOffset.offsetX;

        const y1 =
            HEADER_ROW_HEIGHT +
            (minRow - scrollOffset.startRow) * DEFAULT_ROW_HEIGHT -
            scrollOffset.offsetY;

        const w = (maxCol - minCol + 1) * DEFAULT_COL_WIDTH;
        const h = (maxRow - minRow + 1) * DEFAULT_ROW_HEIGHT;

        // Highlight fill (light blue)
        ctx.fillStyle = "rgba(0, 120, 215, 0.2)";
        ctx.fillRect(x1, y1, w, h);

        // Border
        ctx.strokeStyle = "rgb(0, 120, 215)";
        ctx.lineWidth = 2;
        ctx.strokeRect(x1, y1, w, h);
    }, [copyCellPosition, scrollOffset.startCol, scrollOffset.startRow, scrollOffset.offsetX, scrollOffset.offsetY]);




    // Mouse down handler
    const onMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        const cell = getCellFromMouse(e);
        if (cell.row < 0 || cell.col < 0) return;

        setIsCopyingCell(true);
        setCopyCellPosition({
            startRow: cell.row,
            startCol: cell.col,
            endRow: cell.row,
            endCol: cell.col,
        });
    }, [getCellFromMouse]);

    
    // Mouse move handler   
    const onMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        if (!isCopyingCell || !copyCellPosition) return;

        const cell = getCellFromMouse(e);
        if (cell.row < 0 || cell.col < 0) return;

        setCopyCellPosition({
            ...copyCellPosition,
            endRow: cell.row,
            endCol: cell.col,
        });
    }, [isCopyingCell, copyCellPosition, getCellFromMouse]);


    // Mouse up handler
    const onMouseUp = useCallback(() => {
        setIsCopyingCell(false);
    }, []);


    // Window resize listener
    useEffect(() => {
        const resize = () =>
            setCanvasSize({
                width: window.innerWidth,
                height: window.innerHeight,
            });

        window.addEventListener('resize', resize);
        return () => window.removeEventListener('resize', resize);
    }, []);

    // Draw the complete sheet
    useEffect(() => {
        if (!canvasRef.current) return;

        const canvas = canvasRef.current;
        canvas.width = canvasSize.width;
        canvas.height = canvasSize.height;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Calculate visible rows & columns accounting for scroll index
        const { visible: visibleRows } = calculateRowAndColToDisplay(
            DEFAULT_ROW_HEIGHT,
            canvas.height,
            HEADER_ROW_HEIGHT,
            scrollOffset.startRow
        );

        const { visible: visibleCols } = calculateRowAndColToDisplay(
            DEFAULT_COL_WIDTH,
            canvas.width,
            HEADER_COL_WIDTH,
            scrollOffset.startCol
        );

        const sizes = {
            width: canvas.width,
            height: canvas.height,
            rowHeight: DEFAULT_ROW_HEIGHT,
            colWidth: DEFAULT_COL_WIDTH,
            headerRowHeight: HEADER_ROW_HEIGHT,
            headerColWidth: HEADER_COL_WIDTH,
        };

        const scrollState = {
            startRow: scrollOffset.startRow,
            startCol: scrollOffset.startCol,
            offsetX: scrollOffset.offsetX,
            offsetY: scrollOffset.offsetY,
        };

        // --- Drawing pipeline (correct order!) ---
        drawHeaderAreas(ctx, sizes);
        drawGrid(ctx, visibleRows, visibleCols, sizes, scrollState);
        drawHeaderBorders(ctx, visibleRows, visibleCols, sizes, scrollState);
        drawHeaders(ctx, visibleRows, visibleCols, sizes, scrollState, getCharacterCode);
        drawSelection(ctx);
    }, [canvasSize, scrollOffset, drawSelection]);

    return (
        <div className="canvasContainer">
            <canvas ref={canvasRef} className="canvas" />

            {/* Scroll overlay */}
            <div className="canvasOverlay" onScroll={onScroll} onMouseDown={onMouseDown} onMouseMove={onMouseMove} onMouseUp={onMouseUp}>
                <div style={{ width: `${maxScroll.maxScrollX + 2000}px`, height: '1px' }} />
                <div style={{ height: `${maxScroll.maxScrollY + 2000}px`, width: '1px' }} />
            </div>
        </div>
    );
}

export default Sheet;
