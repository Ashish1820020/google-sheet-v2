import {useEffect, useRef} from 'react';
import {DEFAULT_ROW_HEIGHT, DEFAULT_COL_WIDTH} from '../models/sheet.constant';
import {calculateRowAndColToDisplay,} from '../utils/commonFunctions';
function Sheet() {
    const canvasRef = useRef(null);
    const {visible: visibleRows} = calculateRowAndColToDisplay(DEFAULT_ROW_HEIGHT, window.innerHeight);
    const {visible: visibleCols} = calculateRowAndColToDisplay(DEFAULT_COL_WIDTH, window.innerWidth);
    console.log({visibleRows, visibleCols});


    useEffect(() => {
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, canvas.width, canvas.height);

        context.strokeStyle = '#e0e0e0';

        // Draw horizontal lines
        visibleRows.forEach((rowIndex) => {
            const y = rowIndex * DEFAULT_ROW_HEIGHT;
            context.beginPath();
            context.moveTo(0, y);
            context.lineTo(canvas.width, y);
            context.stroke();
        });

        // Draw vertical lines
        visibleCols.forEach((colIndex) => {
            const x = colIndex * DEFAULT_COL_WIDTH;
            context.beginPath();
            context.moveTo(x, 0);
            context.lineTo(x, canvas.height);
            context.stroke();
        });
    }, [visibleRows, visibleCols]);
  return (
    <div className="canvasContainer">
        <canvas id="canvas" className="canvas" ref={canvasRef}/>
    </div>
  );
}

export default Sheet;