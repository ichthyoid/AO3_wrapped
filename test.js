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

    // score linebreaks by how much space they leave
     function getBadness(widths, aspectRatio){
        //console.log(widths);
        let badness = 0;
        let idealLength = widths.length;
        for (const line of widths){
            let lineLength = 0;
            for (const width of line){
                lineLength += width;
            };
            badness += Math.pow(idealLength - (lineLength / aspectRatio), 2);
        };
        //console.log(badness);
        return badness;
    };

   function getBadnessNew(lines, badnessScores, minBadness, aspectRatio){
        //console.log(lines);
        let badness = 0;
        let idealLength = lines.length;
        for (const line of lines){
            let lineLength = 0;
            if (badnessScores.has(line)){
                badness += badnessScores.get(line);
            } else {
                for (const width of line){
                    lineLength += width;
                };
                let lineBadness = Math.pow(idealLength - (lineLength / aspectRatio), 2);
                badnessScores.set(line, lineBadness);
                badness += lineBadness;
            };
            if (badness > minBadness){
                return Infinity;
            };
        };
        //console.log(badness);
        return badness;
    };

    // recursively check all possible line breaks
    //lines are collections of word lengths corresponding to words on a single line
    // [[word1 length, word2 length],[word3 length]]
    function testLines(lines, words, aspectRatio){
        //base case: all words have been assigned to lines
        if (words.length == 0){
            return [lines, getBadness(lines, aspectRatio)];
        };
        let minLines = [];
        let minBadness = Infinity;
        // test line breaks where the next line has one word, then two words, etc.
        for (let i=1; i<=words.length; i++){
            //move one word onto lines
            let [newLines, newBadness] = testLines(lines.concat([words.slice(0,i)]), words.slice(i), aspectRatio);
            if (newBadness < minBadness){
                minLines = newLines;
                minBadness = newBadness;
            };
        };
        return [minLines, minBadness];
    };

    function testLinesNew(words, aspectRatio){
        let minLines = [];
        let minBadness = Infinity;
        // for each number of line breaks
        for (let numLines=1; numLines<words.length + 1; numLines++){
            let badnessScores = new Map();
            let tempWords = words;
            let [newLines, newBadness] = testNLines([], tempWords, numLines-1, badnessScores, minBadness, aspectRatio);
            //console.log(newBadness);
            if (newBadness < minBadness){
                minLines = newLines;
                minBadness = newBadness;
            } else {
                break;
            };
        };
        return [minLines, minBadness];
    };

    function testNLines(lines, words, remainingBreaks, badnessScores, minBadness, aspectRatio){
        let minLines = [];

        if (words.length == 0){
            return [lines, getBadnessNew(lines, badnessScores, minBadness, aspectRatio)];
        } else if (remainingBreaks == 0){
            return [lines.concat([words]), getBadnessNew(lines.concat([words]), badnessScores, minBadness, aspectRatio)];
        };
        for (let i=1; i<=words.length-remainingBreaks; i++){
            let [newLines, newBadness] = testNLines(lines.concat([words.slice(0,i)]), words.slice(i), remainingBreaks-1, badnessScores, minBadness, aspectRatio);
            if (newBadness < minBadness){
                minLines = newLines;
                minBadness = newBadness;
            };
        };
        return [minLines, minBadness];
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
            let splitLines;
            let badness;
            if (newAlgorithm) {
                console.time('newAlgorithm');
                [splitLines, badness] = testLinesNew(widths, width/height);
                console.timeEnd('newAlgorithm');
            } else {
                console.time('oldAlgorithm');
                [splitLines, badness] = testLines([], widths, width/height);
                console.timeEnd('oldAlgorithm');
            };
            //console.log("best:")
            //console.log(splitLines);
            let splitText = [];
            for (const line of splitLines){
                const lineWords = boxes.slice(0, line.length);
                //console.log(lineWords);
                let lineText = "";
                for (const word of lineWords){
                    lineText += word;
                    const spacer = spacers.shift();
                    if (spacer == " "){
                        lineText += " ";
                    };
                };
                splitText.push(lineText.trim());
                boxes = boxes.slice(line.length);
            };
            text = splitText.join("\n");

        };
        // draw text
        fontSize(ctx, height);
        let textLines = String(text).split("\n");
        let maxWidth = 0;
        for (const line of textLines){
            const lineSize = ctx.measureText(line);
            maxWidth = Math.max(maxWidth, lineSize.width);
        };
        const size = Math.min(height / textLines.length, height * (width / maxWidth));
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
        textBox(page2, 540, 1080, 800, 1500, test_text, showBounds, true, true);
    });
});
