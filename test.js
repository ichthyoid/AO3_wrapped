const button = document.getElementById("confirm");
button.addEventListener("click", function(){
    const test_text = document.getElementById("work-data").value;
    //const test_text = "the quick brown fox jumped over the lazy dog"; 
    // draw functions
    function fontSize(ctx, size){
        let fontData = ctx.font.split(" ");
        ctx.font = String(size) + "px " + fontData[1];
    };

    function centeredImage(ctx, img, x, y, width, height){
        ctx.drawImage(img, x-width/2, y-height/2, width, height)
    };

    function shortest(words, wordWidths, spacers, spacerWidths, size, lineWidth){
        let count = wordWidths.length;
        let offsets = [0];
        spacerWidths.push(0);
        spacers.push("");
        for (let k=0; k<count;k++){
            offsets.push(offsets.at(-1) + ((wordWidths[k] + spacerWidths[k])*size));
        };
        let minima = [0].concat(Array(count).fill(Infinity));
        let breaks = Array(count + 1).fill(0);
        for (let i=0; i<count; i++){
            let j = i+1;
            while (j<= count){
                let w = offsets[j] - offsets[i] + j-i-1;
                if (w>lineWidth){
                    break;
                };
                let cost = minima[i] + Math.pow(lineWidth-w,2);
                if (cost < minima[j]){
                    minima[j] = cost;
                    breaks[j] = i;
                }
                j += 1;
            };
        };
        let lines = [];
        let j = count;
        while (j>0){
            let i = breaks[j];
            let line = "";
            for (let l=i;l<j-1;l++){
                line += words[l] + spacers[l];
            };
            line += words[j-1];
            console.log(line);
            lines.push(line);
            //lines.push(words.slice(i,j).join(""));
            j = i;
        }
        return lines.reverse();
    };

    function testLinesGood(words, wordWidths, spacers, spacerWidths, width, height){
        let lines = [];
        let size;
        for (size=1;size<height;size+=1){
            let newLines = shortest(words, wordWidths, spacers, spacerWidths, size, width);
            //console.log(newLines.length * size);
            if (newLines.length * size>height || newLines.length < lines.length){
                break;
            }
            lines = newLines;
        };
        return lines;
    };

    //characters to split lines at and their penalties
    /*const splitChars = new Map();
    splitChars.set(" ", 1.1)
    splitChars.set("/", 1);
    splitChars.set("-", 1);
    splitChars.set(":", 1);
    splitChars.set(")", 1);
    splitChars.set("(", 1);*/
    const splitCharsRegex = / |\/|-|:|[^ ]\([^)]|\)/;

    function textBox(ctx, x, y, width, height, text, fill, breakLines = true, newAlgorithm=false){
        // store current fill color
        let prevFill = ctx.fillStyle;
        // box to preview area text may take up
        if (fill) {
            ctx.fillStyle = "gray";
            ctx.fillRect(x - width/2, y - height/2, width, height);
        }
        ctx.fillStyle = prevFill;
        ctx.textBaseline = "middle";
        let textLines;
        if (breakLines){
            fontSize(ctx, 1);
            
            // split text into words
            //let words = String(text).split(/ |\//g);
            //let words = String(text).split(" ");
            let words = [];
            let spacers = [];
            let nextSplit = text.search(splitCharsRegex);
            while (nextSplit != -1) {
                words.push(text.slice(0, nextSplit));
                spacers.push(text.slice(nextSplit,nextSplit+1));
                text = text.slice(nextSplit+1);
                nextSplit = text.search(splitCharsRegex);
            };
            
            if (text != ""){
                words.push(text);
            };
            //console.log(words);
            //console.log(spacers);
            // get length of each word
            let wordWidths = [];
            let spacerWidths = [];
            for (const word of words){
                wordWidths.push(ctx.measureText(word).width);
            };
            const spacerMap = new Map();
            spacerMap.set(" ", ctx.measureText(" ").width);
            for (const spacer of spacers){
                if (spacerMap.has(spacer)){
                    spacerWidths.push(spacerMap.get(spacer));
                } else {
                    let spacerWidth = ctx.measureText(spacer).width;
                    spacerMap.set(spacer, spacerWidth);
                    spacerWidths.push(spacerWidth);
                };
            };
            textLines = testLinesGood(words, wordWidths, spacers, spacerWidths, width, height);
        } else {
            textLines = String(text).split("\n");
        };
        // draw text
        fontSize(ctx, height);
        let maxWidth = 0;
        for (const line of textLines){
            const lineSize = ctx.measureText(line);
            maxWidth = Math.max(maxWidth, lineSize.width);
        };
        let size = Math.min(height / textLines.length, height * (width / maxWidth));
        fontSize(ctx, size);
        for (const [index, line] of textLines.entries()){
            const lineSize = ctx.measureText(line);
            //ctx.fillText(line, x - lineSize.width/2, y + height - size * index - lineSize.actualBoundingBoxAscent - lineSize.actualBoundingBoxDescent);
            //ctx.fillText(line, x - lineSize.width/2, y + height/2 - size * index - (height-(size*textLines.length))/2);
            ctx.fillText(line, x - lineSize.width/2, y - size * (textLines.length/2 - index - 1/2));
        };
    };

    // image functions
    function createPage(pageId){
        const p = document.getElementById(pageId);
        p.style.display = "inline";
        const page = p.getContext("2d");
        
        //background
        page.fillStyle = "white";
        page.fillRect(0, 0, 1080, 1920);

        page.fillStyle = "white";
        page.font = "10px league_spartan_bold";
        return page;
    };


    document.fonts.load("12px league_spartan_bold").then(font => {
        const showBounds = true;
        const red = "rgba(151,0,0)"

        //page 1
        //const page1 = createPage("page-1");

        //page1.fillStyle = "black";
        //textBox(page1, 540, 1080, 800, 1500, test_text, showBounds);
        //page 2
        const page2 = createPage("page-2");

        page2.fillStyle = "black";
        textBox(page2, 540, 1080, 800, 600, test_text, showBounds, true, true);
    });
});
