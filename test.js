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

    function shortest(words, wordWidths, lineWidth){
        let count = wordWidths.length;
        let offsets = [0];
        for (const wordWidth of wordWidths){
            offsets.push(offsets.at(-1) +wordWidth);
        }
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
            lines.push(words.slice(i,j).join(" "));
            j = i;
        }
        return lines.reverse();
    };

    function testLinesGood(words, wordWidths, width, height){
        let lines = [];
        let size;
        console.log(wordWidths);
        for (size=1;size<height;size+=1){
            let newLines = shortest(words, wordWidths, width/size);
            if ((1+newLines.length) * size>height){
                break;
            }
            lines = newLines;
        };
        
        return [lines, size-1];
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
        let size;
        if (breakLines){
            fontSize(ctx, 1);
            
            // split text into words
            //let boxes = String(text).split(/ |\//g);
            //let boxes = String(text).split(" ");
            let boxes = [];
            let spacers = [];
            let nextSplit = text.search(splitCharsRegex);
            while (nextSplit != -1) {
                if (text.charAt(nextSplit) == " "){
                    boxes.push(text.slice(0, nextSplit));
                } else {
                    boxes.push(text.slice(0, nextSplit+1));
                };
                spacers.push(text.slice(nextSplit,nextSplit+1));
                text = text.slice(nextSplit+1);
                nextSplit = text.search(splitCharsRegex);
            };
            
            if (text != ""){
                boxes.push(text);
                spacers.push("");
            };
            
            // get length of each word
            let widths = [];
            for (const box of boxes){
                widths.push(ctx.measureText(box).width);
            };
            // looking for way to split text with lowest badness
            //console.log(text);
            [textLines, size] = testLinesGood(boxes, widths, width, height);
            fontSize(ctx, size);
        } else {
            size = Math.min(height / textLines.length, height * (width / maxWidth));
            // draw text
            fontSize(ctx, height);
            textLines = String(text).split("\n");
            let maxWidth = 0;
            for (const line of textLines){
                const lineSize = ctx.measureText(line);
                maxWidth = Math.max(maxWidth, lineSize.width);
            
            };
            fontSize(ctx, size);
        
        };
        
        
        console.log(size);
            console.log(textLines);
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
        textBox(page2, 540, 1080, 800, 1500, test_text, showBounds, true, true);
    });
});
