import { useEffect, useRef, useState } from 'react';

import {
    DEFAULT_ROW_HEIGHT,
    DEFAULT_COL_WIDTH,
    HEADER_COL_WIDTH,
    HEADER_ROW_HEIGHT
} from '../../models/sheet.constant';

import { calculateRowAndColToDisplay, getCharacterCode, drawGrid, drawHeaders, drawHeaderAreas, drawHeaderBorders} from '../../utils/canvas';

function Sheet() {
    const canvasRef = useRef(null);

    const [canvasSize, setCanvasSize] = useState({
        width: window.innerWidth,
        height: window.innerHeight
    });

    // Resize listener
    useEffect(() => {
        const resize = () =>
            setCanvasSize({
                width: window.innerWidth,
                height: window.innerHeight
            });

        window.addEventListener("resize", resize);
        return () => window.removeEventListener("resize", resize);
    }, []);

    // Draw Sheet
    useEffect(() => {
        if (!canvasRef.current) return;

        const canvas = canvasRef.current;
        canvas.width = canvasSize.width;
        canvas.height = canvasSize.height;

        const ctx = canvas.getContext("2d");

        // Clear canvas
        ctx.clearRect(0, 0, canvasSize.width, canvasSize.height);

        // Compute visible rows & cols
        const { visible: visibleRows } = calculateRowAndColToDisplay(
            DEFAULT_ROW_HEIGHT,
            canvas.height,
            HEADER_ROW_HEIGHT
        );

        const { visible: visibleCols } = calculateRowAndColToDisplay(
            DEFAULT_COL_WIDTH,
            canvas.width,
            HEADER_COL_WIDTH
        );

        const sizes = {
            width: canvasSize.width,
            height: canvasSize.height,
            rowHeight: DEFAULT_ROW_HEIGHT,
            colWidth: DEFAULT_COL_WIDTH,
            headerRowHeight: HEADER_ROW_HEIGHT,
            headerColWidth: HEADER_COL_WIDTH
        };

        // ---- Render calls ----
        drawHeaderAreas(ctx, sizes);
        drawHeaderBorders(ctx, visibleRows, visibleCols, sizes);  // <-- new
        drawGrid(ctx, visibleRows, visibleCols, sizes);
        drawHeaders(ctx, visibleRows, visibleCols, sizes, getCharacterCode);

    }, [canvasSize]);

    return (
        <div className="canvasContainer">
            <canvas ref={canvasRef} className="canvas" />
        </div>
    );
}

export default Sheet;
