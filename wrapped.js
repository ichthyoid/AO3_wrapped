const button = document.getElementById("confirm");
button.addEventListener("click", function(){
    let year = document.getElementById('target-year').value;
    let data_text = document.getElementById('ao3-data').value.split('\n');
    let data = [];
    let colNames = data_text.shift().split('\t');
    data_text.forEach(work_data => {
        if (work_data != ''){
            data.push(work_data.split('\t'));
        }
    });

    // data functions
    function filterCol(data, colName, filter){
        let colNum = colNames.indexOf(colName);
        let filteredData = [];
        data.forEach(function(column){
            if (column[colNum] == filter){
                filteredData.push(column);
            };
        });
        return filteredData;
    };

    function sumCol(data, colName){
        let colNum = colNames.indexOf(colName);
        let total = 0;
        data.forEach(function(column){
            total += Number(column[colNum]);
        });
        return total;
    };

    function rankCol(data, colName, slice=0){
        let colNum = colNames.indexOf(colName);
        let dataMap = new Map();
        data.forEach(function(column){
            let colVals = column[colNum].split(',');
            for (const e of colVals){
                if (e != '' && dataMap.has(e)){
                    dataMap.set(e, dataMap.get(e) + 1);
                } else {
                    dataMap.set(e, 1);
                };
            };
        });
        let dataSorted = [...dataMap.entries()].sort((a,b) => b[1] - a[1]);
        if (slice > 0){
            return dataSorted.slice(0, slice);
        } else {
            return dataSorted;
        };
    };

    function formatList(list){
        let out = [];
        for (const item of list){
            out.push(item[0] + ' (' + item[1] + ')');
        };
        return out.join(', ');
    };

    // draw functions
    function fontSize(ctx, size){
        let fontData = ctx.font.split(' ');
        ctx.font = String(size) + 'px ' + fontData[1];
    };

    function centeredImage(ctx, img, x, y, width, height){
        ctx.drawImage(img, x-width/2, y-height/2, width, height)
    };

    function textBox(ctx, x, y, width, height, text, fill=false){
        // store current fill color
        let prevFill = ctx.fillStyle;
        // box to preview area text may take up
        if (fill) {
            ctx.fillStyle = "gray";
            ctx.fillRect(x - width/2, y - height/2, width, height);
        }
        ctx.fillStyle = prevFill;
        // draw text
        fontSize(ctx, height);
        let textSize = ctx.measureText(text);
        fontSize(ctx, Math.min(height, height * (width / textSize.width)));
        textSize = ctx.measureText(text);
        ctx.fillText(text, x - textSize.width/2, y + textSize.actualBoundingBoxAscent/2);
    };

    // filter data
    if (year != ''){
        data = filterCol(data, 'visit_year', year);
    };
    data = filterCol(data, 'marked_for_later', '');

    // generate summary stats
    let summary = [];
    summary.push("Words: " + sumCol(data, 'words'));
    summary.push("Works: " + data.length);
    summary.push("Top Relationship:" + formatList(rankCol(data, 'relationships', 1)));
    summary.push("Top Character: " + formatList(rankCol(data, 'characters', 1)));
    summary.push("Top Tag: " + formatList(rankCol(data, 'freeform', 1)));
    summary.push("Top Fandom: " + formatList(rankCol(data, 'fandom', 1)));
    document.getElementById('output-text').innerText = summary.join('\n');
    
    //page 1
    var c = document.getElementById("page-1");
    c.style.display = 'inline';
    var ctx = c.getContext("2d");
    
    //background
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, 1080, 1920);

    var img = document.getElementById("img-1");
    centeredImage(ctx, img, 540, 800, 512, 512);

    ctx.fillStyle = "white";
    ctx.font = "10px cmu_serifroman";
    //ctx.textAlign = "center";
    //ctx.textBaseline = "middle";

    //ctx.fillText(summary[0], 10, 60);
    textBox(ctx, 540, 60, 600, 50, summary[0], true);
    textBox(ctx, 540, 120, 600, 50, summary[1], true);
    textBox(ctx, 540, 180, 600, 50, summary[2], true);
    textBox(ctx, 540, 240, 600, 50, summary[3], true);
    textBox(ctx, 540, 300, 600, 50, summary[4], true);
    textBox(ctx, 540, 360, 600, 50, summary[5], true);
    //ctx.fillText(summary[1], 10, 120);
});