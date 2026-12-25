// #DATA FUNCTIONS
function filterCol(data, colNames, colName, filter){
    let colNum = colNames.indexOf(colName);
    let filteredData = [];
    data.forEach(function(column){
        if (column[colNum] == filter){
            filteredData.push(column);
        };
    });
    return filteredData;
};

function sumCol(data, colNames, colName){
    let colNum = colNames.indexOf(colName);
    let total = 0;
    data.forEach(function(column){
        total += Number(column[colNum]);
    });
    return total;
};

function rankCol(data, colNames, colName){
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

function rankWorks(data, colNames, rankCol, labelCol){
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

// #TEXT FUNCTIONS
function formatList(list){
    let out = [];
    for (const item of list){
        out.push(item[0] + " (" + item[1] + ")");
    };
    return out.join(", ");
};

//format number
function formatNumber(num){
    return new Intl.NumberFormat("en-US").format(
        Number(num),
    );
};

// set font size
function fontSize(ctx, size){
    let fontData = ctx.font.split(" ");
    ctx.font = String(size) + "px " + fontData[1];
};

// ##LINE BREAKING
const splitCharsRegex = / |\/|-|:|[^ ]\([^)]|\)/;
// find best line breaks for a given line width
function breakLines(words, wordWidths, spacers, spacerWidths, size, lineWidth){
    let count = wordWidths.length;
    let offsets = [0];
    spacerWidths.push(0);
    spacers.push("");
    for (let k=0; k<count;k++){
        offsets.push(offsets.at(-1) + ((wordWidths[k] + spacerWidths[k])*size));
    };
    let minima = [0].concat(Array(count).fill(Infinity));
    let breaks = Array(count + 1).fill(0);
    for (let lineStart=0; lineStart<count; lineStart++){
        let lineEnd = lineStart+1;
        while (lineEnd <= count){
            let currentLine = offsets[lineEnd] - offsets[lineStart] - spacerWidths[lineStart+1];
            if (currentLine > lineWidth){
                break;
            };
            let cost = minima[lineStart] + Math.pow(lineWidth-currentLine,2);
            if (cost < minima[lineEnd]){
                minima[lineEnd] = cost;
                breaks[lineEnd] = lineStart;
            }
            lineEnd += 1;
        };
    };
    let lines = [];
    let lineEnd = count;
    while (lineEnd>0){
        let lineStart = breaks[lineEnd];
        let line = "";
        for (let wordIdx = lineStart; wordIdx < lineEnd; wordIdx++){
            line += words[wordIdx] + spacers[wordIdx];
        };
        line = line.trim();
        lines.push(line);
        lineEnd = lineStart;
    }
    return lines.reverse();
};

// find best font size and line breaks to fit text into a box
function fitLines(words, wordWidths, spacers, spacerWidths, width, height){
    let lines = [];
    let size;
    for (size=1;size<height;size+=1){
        let newLines = breakLines(words, wordWidths, spacers, spacerWidths, size, width);
        if (newLines.length * size>height || newLines.length < lines.length){
            break;
        }
        lines = newLines;
    };
    return lines;
};

// split text into words by potential line breaking characters
function splitIntoWords(ctx, text, splitCharsRegex){
    fontSize(ctx, 1);
    let words = [];
    let spacers = [];
    let nextSplit = text.search(splitCharsRegex);
    while (nextSplit != -1) {
        if (text.charAt(nextSplit) == " "){
            words.push(text.slice(0, nextSplit));
            spacers.push(text.slice(nextSplit,nextSplit+1));
        } else {
            words.push(text.slice(0, nextSplit+1));
            spacers.push("");
        };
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
    return [words, wordWidths, spacers, spacerWidths];
};

// draw text in a box
function textBox(ctx, x, y, width, height, text, showBounds=false, breakLines=true, fillStyle=ctx.fillStyle, align='center'){
    // store current canvas context
    ctx.save();
    // box to preview area text may take up
    if (showBounds) {
        ctx.strokeStyle = "gray";
        ctx.strokeRect(x - width/2, y - height/2, width, height);
    }
    let textLines;
    if (breakLines){
        let [words, wordWidths, spacers, spacerWidths] = splitIntoWords(ctx, text, splitCharsRegex);
        textLines = fitLines(words, wordWidths, spacers, spacerWidths, width, height);
    } else {
        textLines = String(text).split("\n");
    };
    // draw text
    ctx.fillStyle = fillStyle;
    fontSize(ctx, height);
    let maxWidth = 0;
    for (const line of textLines){
        const lineSize = ctx.measureText(line);
        maxWidth = Math.max(maxWidth, lineSize.width);
    };
    let size = Math.min(height / textLines.length, height * (width / maxWidth));
    fontSize(ctx, size);
    ctx.textBaseline = 'middle';
    for (const [index, line] of textLines.entries()){
        const lineSize = ctx.measureText(line);
        switch (align){
            case 'center':
                ctx.fillText(line, x - lineSize.width/2, y - size * (textLines.length/2 - index - 1/2));
                break;
            case 'left':
                ctx.fillText(line, x - width/2, y - size * (textLines.length/2 - index - 1/2));
                break;
            case 'right':
                ctx.fillText(line, x + width/2 - lineSize.width, y - size * (textLines.length/2 - index - 1/2));
        };
        
    };
    ctx.restore();
};

// #COMMENTS
function catComment(map, value, defaultComment){
    if (map.has(value)){
        return map.get(value);
    } else {
        return defaultComment
    };
};

const tagComments = new Map([
    ["Alternate Universe", "Let's escape canon for a second"],
    ["Fluff", "We all need our daily dose of sugar"],
    ["Angst", "...Are you okay friend?"],
    ["Sexual Content", "Bonk??"],
    ["Sex", "Bonk??"],
    ["Smut", "Bonk??"],
    ["Anal Sex", "Bonk??"],
    ["Hurt/Comfort", "...emphasis on /Comfort/"],
    ["Humor", "Better laugh than cry, right?"],
    ["Crack", "Better laugh than cry, right?"],
    ["Established Relationship", "Ah yes, we love the domesticity"],
    ["One Shot", "Make it short!"],
    ["Slow burn", "Nothing like this delicious torture"],
    ["Pining", "Nothing like this delicious torture"],
    ["Happy Ending", "We all need the happy ending"],
    ["Angst with a Happy Ending", "We all need the happy ending"],
    ["Plot What Plot/Porn Without Plot", "Who needs plot?"],
    ["Fluff and Angst", "Because why not both?"],
    ["Fluff and Smut", "Because why not both?"],
    ["Enemies to Lovers", "Ohhh you wanna kiss me so bad"],
    ["Alternate Universe - College/University", "An entire world of fiction, and this is where you go"],
    ["University", "An entire world of fiction, and this is where you go"],
    ["Canon Compliant", "An entire world of fiction, and this is where you go"],
    ["Alpha/Beta/Omega Dynamics", "There are two wolves inside you, and they like it there"]
]);

const ratingComments = new Map([
   ["Explicit", "no judging"],
   ["Mature", "good for you!"],
   ["Teen And Up Audiences", "Jesus is proud"],
   ["General Audiences", "very vanilla of you"],
   ["Not Rated", "how???"]
]);

function numComment(list, num){
    for (const comment of list){
        if (num < comment[0]){
            return comment[1];
        };
    };
};

const workComments = [
    [5000, "You're more of a short story kind of person"],
    [50000, "Not bad, that's the average length of a novella!"],
    [100000, "That's basically the length of one of the Golden Compass books!"],
    [200000, "Good job, you've basically read the Iliad!"],
    [Infinity, "Wow... this one is longer than your average novel!"]
];

const wordsComments = [
    [50000, "Not much of a reader, are you?"],
    [120000, "That's equivalent to a whole novel!"],
    [250000, "That's almost Crime and Punishment!"],
    [320000, "Look at that, that could be an A Song of Ice and Fire book!"],
    [450000, "You've almost finished the Earthsea series!"],
    [600000, "That's almost the equivalent of the Lord of the Ring series!"],
    [1000000, "That's almost the equivalent of the first three Stormlight Archive books!"],
    [1800000, "That's almost the equivalent of the Song of Ice and Fire series!"],
    [4400000, "That's almost the equivalent of the Wheel of Time!"],
    [17000000, "That's more than the Wheel of Time!"],
    [Infinity, "Wow, that's more than the Wandering Inn!"]
];

// #IMAGE FUNCTIONS
function centeredImage(ctx, img, x, y, width, height){
    ctx.drawImage(img, x-width/2, y-height/2, width, height)
};

function createPage(pageId){
    const p = document.getElementById(pageId);
    p.style.display = "inline";
    const page = p.getContext("2d");
    
    page.fillStyle = "black";
    page.fillRect(0, 0, 1080, 1920);

    page.fillStyle = "white";
    page.font = "10px league_spartan_bold";
    return page;
};

const loadImage = async src => {
    const img = new Image();
    img.src = src;
    await img.decode();
    return img;
};

const imagePreloads = [
    "https://raw.githubusercontent.com/soupbanana/AO3_wrapped/refs/heads/main/1.png",
    "https://raw.githubusercontent.com/soupbanana/AO3_wrapped/refs/heads/main/2.png",
    "https://raw.githubusercontent.com/soupbanana/AO3_wrapped/refs/heads/main/3.png",
    "https://raw.githubusercontent.com/soupbanana/AO3_wrapped/refs/heads/main/4.png",
];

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

    // filter data
    if (year != ""){
        data = filterCol(data, colNames, "visit_year", year);
    };
    data = filterCol(data, colNames, "marked_for_later", "");

    // generate summary stats
    const summary = new Map();
    summary.set("words", sumCol(data, colNames, "words"));
    summary.set("works", data.length);
    summary.set("relationships", rankCol(data, colNames, "relationships"));
    summary.set("characters", rankCol(data, colNames, "characters"));
    summary.set("tags", rankCol(data, colNames, "freeform"));
    summary.set("fandoms", rankCol(data, colNames, "fandom"));
    summary.set("authors", rankCol(data, colNames, "author"));
    summary.set("ratings", rankCol(data, colNames, "rating"));
    summary.set("words_title", rankWorks(data, colNames, "words", "title"));
    summary.set("words_author", rankWorks(data, colNames, "words", "author"));

    document.fonts.load("12px league_spartan_bold").then(font => {
        Promise.all(imagePreloads.map(loadImage)).then(images => {
            const showBounds = false;
            const red = "rgba(151,0,0)"

            //page 1
            const page1 = createPage("page-1");
            page1.drawImage(images[0], 0, 0, 1080, 1920);
            //patch over date
            page1.fillStyle = "white";
            page1.fillRect(440, 260, 200, 80);

            page1.fillStyle = "black";
            textBox(page1, 540, 300, 180, 80, year, showBounds, false);
            textBox(page1, 540, 560, 800, 200, formatNumber(summary.get("works")), showBounds, false, red);
            textBox(page1, 540, 950, 800, 150, formatNumber(summary.get("words")), showBounds, false, red);
            textBox(page1, 540, 1080, 300, 100, "words", showBounds, false);
            textBox(page1, 540, 1240, 600, 200, numComment(wordsComments, summary.get("words")), showBounds);
            
            //longest work
            textBox(page1, 540, 1500, 800, 120, summary.get("words_title")[0][0], showBounds, true, red);
            textBox(page1, 540, 1610, 800, 80, "by " + summary.get("words_author")[0][0], showBounds);
            textBox(page1, 540, 1680, 800, 50, "with " + formatNumber(summary.get("words_title")[0][1]) + " words", showBounds, false);
            textBox(page1, 540, 1760, 500, 100, numComment(workComments, summary.get("words_title")[0][1]), showBounds);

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
            textBox(page3, 450, 400, 800, 150, summary.get("relationships")[0][0], showBounds, true, "black", "left");
            textBox(page3, 720, 600, 600, 150, summary.get("relationships")[1][0], showBounds, true, "black", "left");
            textBox(page3, 880, 800, 350, 100, summary.get("relationships")[2][0], showBounds, true, "black", "left");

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
            textBox(page3, 540, 1560, 850, 350, topAuthorsNames.join("\n"), showBounds, false);

            //page 4
            const page4 = createPage("page-4");
            page4.drawImage(images[3], 0, 0, 1080, 1920);

            //top 4 tags
            page4.fillStyle = red;
            textBox(page4, 740, 440, 600, 150, summary.get("tags")[0][0], showBounds);
            textBox(page4, 800, 880, 500, 100, summary.get("tags")[1][0], showBounds);
            textBox(page4, 750, 1170, 500, 100, summary.get("tags")[2][0], showBounds);
            textBox(page4, 600, 1420, 500, 100, summary.get("tags")[3][0], showBounds);
            //top tag comment
            page4.fillStyle = "black";
            textBox(page4, 740, 640, 400, 120, catComment(tagComments, summary.get("tags")[0][0], "Never gets old"), showBounds);
            //top 4 tags, number of fics
            textBox(page4, 740, 550, 500, 50, summary.get("tags")[0][1] + " fics", showBounds, false);
            textBox(page4, 800, 970, 500, 50, summary.get("tags")[1][1] + " fics", showBounds, false);
            textBox(page4, 750, 1260, 500, 50, summary.get("tags")[2][1] + " fics", showBounds, false);
            textBox(page4, 600, 1500, 500, 50, summary.get("tags")[3][1] + " fics", showBounds, false);
            
            //top rating
            textBox(page4, 290, 1795, 400, 100, summary.get("ratings")[0][0], showBounds, true, "white");
            textBox(page4, 800, 1795, 430, 100, "thats " + summary.get("ratings")[0][1] + " works, " + catComment(ratingComments, summary.get("ratings")[0][0], "I'm not sure what to say"), showBounds);
        });
    });
});
