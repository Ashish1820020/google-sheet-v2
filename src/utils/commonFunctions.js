export const calculateRowAndColToDisplay = (size, display) => {
    const visible = [];
    const startPoints = [];
    const endPoints = [];

    let startPoint = 0;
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