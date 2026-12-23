const button = document.getElementById("confirm");
button.addEventListener("click", function(){
    const year = document.getElementById("target-year").value;
    const data_text = document.getElementById("work-data").value.split("\n");
    let data = [];
    const colNames = data_text.shift().split("\t");
    data_text.forEach(work_data => {
        if (work_data != ""){
            data.push(work_data.split("\t"));
        }
    });

    // read aliases
    const aliases_text = document.getElementById("aliases").value.split("\n");
    const aliases = new Map();
    aliases_text.forEach(alias_line => {
        const alias_data = alias_line.split("\t");
        // what column should the alias apply to
        const alias_col = alias_data.shift();
        // what should we replace aliases with
        const alias_replacement = alias_data.shift();
        for (const alias of alias_data){
            if (!aliases.has(alias_col)){
                let map = new Map();
                aliases.set(alias_col, map);
            };
            aliases.get(alias_col).set(alias, alias_replacement);
        };
    });
    
    // replace alias names in data
    for (const colName of aliases.keys()){
        const colNum = colNames.indexOf(colName);
        const aliasesForCol = aliases.get(colName);
        data = data.map(work => {
            let workData = work[colNum].split(",");
            let workDataAliased = new Set();
            for (let entry of workData) {
                if (aliasesForCol.has(entry)){
                    workDataAliased.add(aliasesForCol.get(entry));
                } else {
                    workDataAliased.add(entry);
                };
            };
            work[colNum] = Array.from(workDataAliased.keys()).join(",");
            return work;
        });
    };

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

    function rankCol(data, colName){
        let colNum = colNames.indexOf(colName);
        let dataMap = new Map();
        data.forEach(function(work){
            let workData = work[colNum].split(",");
            for (const e of workData){
                if (e != "" && dataMap.has(e)){
                    dataMap.set(e, dataMap.get(e) + 1);
                } else {
                    dataMap.set(e, 1);
                };
            };
        });
        let dataSorted = [...dataMap.entries()].sort((a,b) => b[1] - a[1]);
        return dataSorted;
    };

    function rankWorks(data, rankCol, labelCol){
        const rankColNum = colNames.indexOf(rankCol);
        const labelColNum = colNames.indexOf(labelCol);
        const dataList = [];
        data.forEach(function(work){
            let workData = Number(work[rankColNum]);
            let workLabel = work[labelColNum];
            dataList.push([workLabel, workData]);
        });
        const dataSorted = dataList.sort((a,b) => b[1] - a[1]);
        return dataSorted;
    };

    function formatList(list){
        let out = [];
        for (const item of list){
            out.push(item[0] + " (" + item[1] + ")");
        };
        return out.join(", ");
    };

    // draw functions
    function fontSize(ctx, size){
        let fontData = ctx.font.split(" ");
        ctx.font = String(size) + "px " + fontData[1];
    };

    function centeredImage(ctx, img, x, y, width, height){
        ctx.drawImage(img, x-width/2, y-height/2, width, height)
    };

<<<<<<< HEAD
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
=======
    // score linebreaks by how much space they leave
    function getBadnessNew(lines, badnessScores, minBadness, aspectRatio){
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
        return badness;
    };
    // try to split a textbox into lines
    // VERY SLOW - dies after like 30 words rip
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
        return minLines;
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
>>>>>>> efa683f941c24e9418ad180605380ac4dc4571ea
            };
        };
        let lines = [];
        let j = count;
        while (j>0){
            let i = breaks[j];
            let line = "";
            for (let l=i;l<j;l++){
                line += words[l] + spacers[l];
            };
            line = line.trim();
            lines.push(line);
            j = i;
        }
        return lines.reverse();
    };

    function testLines(words, wordWidths, spacers, spacerWidths, width, height){
        let lines = [];
        let size;
        for (size=1;size<height;size+=1){
            let newLines = shortest(words, wordWidths, spacers, spacerWidths, size, width);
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

    function textBox(ctx, x, y, width, height, text, fill, breakLines = true){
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
            // get length of each word and spacer
            let wordWidths = [];
            let spacerWidths = [];
            for (const word of words){
                wordWidths.push(ctx.measureText(word).width);
            };
<<<<<<< HEAD
            const spacerMap = new Map();
            spacerMap.set(" ", ctx.measureText(" ").width);
            for (const spacer of spacers){
                if (spacerMap.has(spacer)){
                    spacerWidths.push(spacerMap.get(spacer));
                } else {
                    let spacerWidth = ctx.measureText(spacer).width;
                    spacerMap.set(spacer, spacerWidth);
                    spacerWidths.push(spacerWidth);
=======
            // looking for way to split text with lowest badness
            //console.log(text);
            let splitLines = testLinesNew(widths, width/height);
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
>>>>>>> efa683f941c24e9418ad180605380ac4dc4571ea
                };
            };
            textLines = testLines(words, wordWidths, spacers, spacerWidths, width, height);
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

    //format number
    function formatNumber(num){
        return new Intl.NumberFormat("en-US").format(
            Number(num),
        );
    };

    // filter data
    if (year != ""){
        data = filterCol(data, "visit_year", year);
    };
    data = filterCol(data, "marked_for_later", "");

    // generate summary stats
    const summary = new Map();
    summary.set("words", sumCol(data, "words"));
    summary.set("works", data.length);
    summary.set("relationships", rankCol(data, "relationships"));
    summary.set("characters", rankCol(data, "characters"));
    summary.set("tags", rankCol(data, "freeform"));
    summary.set("fandoms", rankCol(data, "fandom"));
    summary.set("authors", rankCol(data, "author"));
    summary.set("ratings", rankCol(data, "rating"));
    summary.set("words_title", rankWorks(data, "words", "title"));
    summary.set("words_author", rankWorks(data, "words", "author"));
    //document.getElementById("output-text").innerText = formatList(summary.get("authors"));
    
    // image functions
    function createPage(pageId){
        const p = document.getElementById(pageId);
        p.style.display = "inline";
        const page = p.getContext("2d");
        
        //background
        page.fillStyle = "black";
        page.fillRect(0, 0, 1080, 1920);

        page.fillStyle = "white";
        page.font = "10px league_spartan_bold";
        return page;
    };

    const imagePreloads = [
        "https://raw.githubusercontent.com/ichthyoid/AO3_wrapped/refs/heads/main/1.png",
        "https://raw.githubusercontent.com/ichthyoid/AO3_wrapped/refs/heads/main/2.png",
        "https://raw.githubusercontent.com/ichthyoid/AO3_wrapped/refs/heads/main/3.png",
        "https://raw.githubusercontent.com/ichthyoid/AO3_wrapped/refs/heads/main/4.png",
    ];

    const loadImage = async src => {
        const img = new Image();
        img.src = src;
        await img.decode();
        return img;
    };


    document.fonts.load("12px league_spartan_bold").then(font => {
        Promise.all(imagePreloads.map(loadImage)).then(images => {
            const showBounds = false;
            const red = "rgba(151,0,0)"

            //page 1
            const page1 = createPage("page-1");
            page1.drawImage(images[0], 0, 0, 1080, 1920);

            page1.fillStyle = "black";
            textBox(page1, 540, 300, 180, 80, year, showBounds, false);
            page1.fillStyle = red;
            textBox(page1, 540, 560, 800, 200, formatNumber(summary.get("works")), showBounds, false);
            textBox(page1, 540, 950, 800, 150, formatNumber(summary.get("words")), showBounds, false);
            page1.fillStyle = "black";
            textBox(page1, 540, 1080, 300, 100, "words", showBounds, false);
            textBox(page1, 540, 1240, 600, 200, "that's a number of words.", showBounds);
            
            //longest work
            page1.fillStyle = red;
            textBox(page1, 540, 1500, 800, 120, summary.get("words_title")[0][0], showBounds);
            page1.fillStyle = "black";
            textBox(page1, 540, 1610, 800, 80, "by " + summary.get("words_author")[0][0], showBounds);
            textBox(page1, 540, 1680, 800, 50, "with " + formatNumber(summary.get("words_title")[0][1]) + " words", showBounds, false);
            textBox(page1, 540, 1760, 500, 100, "that's also a number of words", showBounds);

            //page 2
            const page2 = createPage("page-2");
            page2.drawImage(images[1], 0, 0, 1080, 1920);

            //top 3 fandoms
            page2.fillStyle = "white";
            textBox(page2, 540, 740, 850, 150, summary.get("fandoms")[0][0], showBounds);
            page2.fillStyle = red;
            textBox(page2, 540, 975, 700, 100, summary.get("fandoms")[1][0], showBounds);
            page2.fillStyle = "black";
            textBox(page2, 540, 1050, 100, 50, "and", showBounds, false);
            page2.fillStyle = red;
            textBox(page2, 540, 1125, 700, 100, summary.get("fandoms")[2][0], showBounds);

            //top character
            page2.fillStyle = red;
            textBox(page2, 540, 1400, 700, 100, summary.get("characters")[0][0], showBounds);
            page2.fillStyle = "black";
            textBox(page2, 540, 1520, 700, 50, "who appears in " + formatNumber(summary.get("characters")[0][1]) + " works", showBounds, false);

            //page 3
            const page3 = createPage("page-3");
            page3.drawImage(images[2], 0, 0, 1080, 1920);

            //top 3 ships
            page3.fillStyle = "black";
            textBox(page3, 450, 400, 800, 150, summary.get("relationships")[0][0], showBounds);
            textBox(page3, 720, 600, 600, 150, summary.get("relationships")[1][0], showBounds);
            textBox(page3, 880, 800, 350, 100, summary.get("relationships")[2][0], showBounds);

            //top 3 ships, number of fics
            page3.fillStyle = "white";
            textBox(page3, 190, 550, 250, 50, formatNumber(summary.get("relationships")[0][1]) + " fics", showBounds, false);
            textBox(page3, 520, 760, 250, 50, formatNumber(summary.get("relationships")[1][1]) + " fics", showBounds, false);
            textBox(page3, 880, 930, 250, 50, formatNumber(summary.get("relationships")[2][1]) + " fics", showBounds, false);
            
            // top 5 authors
            let topAuthors = summary.get("authors").slice(0,5);
            let topAuthorsNames = [];
            for (let author of topAuthors){
                topAuthorsNames.push(author[0]);
            };
            page3.fillStyle = "black";
            textBox(page3, 540, 1560, 850, 350, topAuthorsNames.join("\n"), showBounds, false);

            //page 4
            const page4 = createPage("page-4");
            page4.drawImage(images[3], 0, 0, 1080, 1920);

            //top 4 tags
            page4.fillStyle = red;
            textBox(page4, 740, 470, 600, 150, summary.get("tags")[0][0], showBounds);
            textBox(page4, 800, 880, 500, 100, summary.get("tags")[1][0], showBounds);
            textBox(page4, 750, 1170, 500, 100, summary.get("tags")[2][0], showBounds);
            textBox(page4, 600, 1420, 500, 100, summary.get("tags")[3][0], showBounds);
            //top 4 tags, number of fics
            page4.fillStyle = "black";
            textBox(page4, 740, 580, 500, 50, summary.get("tags")[0][1] + " fics", showBounds, false);
            textBox(page4, 800, 970, 500, 50, summary.get("tags")[1][1] + " fics", showBounds, false);
            textBox(page4, 750, 1260, 500, 50, summary.get("tags")[2][1] + " fics", showBounds, false);
            textBox(page4, 600, 1500, 500, 50, summary.get("tags")[3][1] + " fics", showBounds, false);
            
            //top rating
            page4.fillStyle = "white";
            textBox(page4, 290, 1795, 400, 100, summary.get("ratings")[0][0], showBounds);
            page4.fillStyle = "black";
            textBox(page4, 800, 1795, 430, 130, "thats " + summary.get("ratings")[0][1] + " works, wowzers", showBounds);
        });
    });
});
