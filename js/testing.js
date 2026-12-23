// draw functions

function centeredImage(ctx, img, x, y, width, height){
    ctx.drawImage(img, x-width/2, y-height/2, width, height)
};

// #LINE BREAKING

//characters to split lines at and their penalties
const splitCharsRegex = / |\/|-|:|[^ ]\([^)]|\)/;
/*const splitChars = new Map();
splitChars.set(" ", 1.1)
splitChars.set("/", 1);
splitChars.set("-", 1);
splitChars.set(":", 1);
splitChars.set(")", 1);
splitChars.set("(", 1);*/

// set font size
function fontSize(ctx, size){
    let fontData = ctx.font.split(" ");
    ctx.font = String(size) + "px " + fontData[1];
};

// find best line breaks for a given line width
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
            let w = offsets[j] - offsets[i] - spacerWidths[i+1];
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
        for (let l=i;l<j;l++){
            line += words[l] + spacers[l];
        };
        line = line.trim();
        lines.push(line);
        j = i;
    }
    return lines.reverse();
};

// #TEXT FUNCTIONS

// find best font size and line breaks to fit text into a box
function fitLines(words, wordWidths, spacers, spacerWidths, width, height){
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
function textBox(ctx, x, y, width, height, text, fill, breakLines = true){
    // store current fill color
    let prevFill = ctx.fillStyle;
    // box to preview area text may take up
    if (fill) {
        ctx.strokeStyle = "gray";
        ctx.strokeRect(x - width/2, y - height/2, width, height);
    }
    ctx.fillStyle = prevFill;
    ctx.textBaseline = "middle";
    let textLines;
    if (breakLines){
        let [words, wordWidths, spacers, spacerWidths] = splitIntoWords(ctx, text, splitCharsRegex);
        textLines = fitLines(words, wordWidths, spacers, spacerWidths, width, height);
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
        ctx.fillText(line, x - lineSize.width/2, y - size * (textLines.length/2 - index - 1/2));
    };
};

// #LAYOUTS
// define a series of boxes and their relationships and find how best to display them
class Layout {
    fontSize;
    layoutHeight;
    boxes = [];
    constructor(ctx, x, y, width, height, splitCharsRegex, showBounds = false) {
        this.ctx = ctx;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.splitCharsRegex = splitCharsRegex;
        this.showBounds = showBounds;
    };
    getBoxes(){
        return this.boxes;
    };
    // add a spacing box
    addBox(height, stretch=0, xOffset=0){
        const box = new layoutBox(this.ctx, xOffset, this.width, height, this.showBounds, stretch);
        this.boxes.push(box);
    };
    // add a text box
    addText(text, width = this.width, xOffset=0, relativeSize = 1, stretch=0, splitCharsRegex = this.splitCharsRegex){
        const textBox = new layoutText(this.ctx, width, text, xOffset, splitCharsRegex, relativeSize, this.showBounds, stretch);
        this.boxes.push(textBox);
    };
    // get best layout
    calculateLayout(){
        // get best font size for each textbox
        for (let size=1;size<this.height;size++){
            let totalHeight = 0;
            let totalStretch = 0;
            for (const box of this.boxes){
                totalHeight += box.getHeight(size);
                totalStretch += box.stretch;
            };
            if (totalHeight>this.height){
                break;
            };
            this.layoutHeight = totalHeight;
            this.fontSize = size;
            this.totalStretch = totalStretch;
        };
        // translate heights into actual coordinates
        let slack = this.height - this.layoutHeight;
        let currentY = this.y - (this.height/2);
        let spacing;
        if (this.totalStretch > 0){
            spacing = slack/this.totalStretch;
        } else {
            spacing = slack;
            currentY += spacing/2;
        };
        for (const box of this.boxes){
            box.setCoords(this.x, currentY + box.height/2 + spacing * box.stretch/2);
            currentY += box.height + spacing * box.stretch;
        };
    };
    // draw all boxes
    draw(){
        if (this.showBounds){
            this.ctx.strokeRect(this.x - this.width/2, this.y - this.height/2, this.width, this.height);
        };
        for (const box of this.boxes){
            box.draw();
        };
    };
};

// blank box in layout for spacing
class layoutBox {
    x;
    y;
    testSize;
    size;
    constructor(ctx, xOffset, width, height, showBounds, stretch){
        this.ctx = ctx;
        this.xOffset = xOffset;
        this.width = width;
        this.height = height;
        this.showBounds = showBounds;
        this.stretch = stretch;
    };
    getHeight(size){
        this.size = this.testSize;
        this.testSize = size;
        return this.height;
    };
    setCoords(x, y){
        this.x = x + this.xOffset;
        this.y = y;
    };
    getCoords(){
        return [this.x, this.y];
    };
    draw(){
        if (this.showBounds){
            let oldFill = this.ctx.fillStyle;
            this.ctx.fillStyle = "gray";
            this.ctx.fillRect(this.x - this.width/2, this.y - this.height/2, this.width, this.height);
            this.ctx.fillStyle = oldFill;
        };
    };
};

// text box in layout
class layoutText {
    x;
    y;
    height;
    testHeight;
    lines;
    testLines;
    constructor(ctx, width, text, xOffset, splitCharsRegex, relativeSize, showBounds, stretch){
        this.ctx = ctx;
        this.width = width;
        [this.words, this.wordWidths, this.spacers, this.spacerWidths] = splitIntoWords(ctx, text, splitCharsRegex);
        this.xOffset = xOffset;
        this.relativeSize = relativeSize;
        this.showBounds = showBounds;
        this.stretch = stretch;
    }
    getHeight(baseFontSize){
        this.lines = this.testLines;
        this.testLines = shortest(this.words, this.wordWidths, this.spacers, this.spacerWidths, baseFontSize * this.relativeSize, this.width);
        this.height = this.testHeight;
        this.testHeight = this.testLines.length * baseFontSize * this.relativeSize;
        return this.testHeight;
    };
    setCoords(x, y){
        this.x = x + this.xOffset;
        this.y = y;
    };
    getCoords(){
        return [this.x, this.y];
    };
    draw(){
        textBox(this.ctx, this.x, this.y, this.width, this.height, this.lines.join("\n"), this.showBounds, false);
    };
};

// #DATA FUNCTIONS

// format number
function formatNumber(num){
    return new Intl.NumberFormat("en-US").format(
        Number(num),
    );
};

// #IMAGE FUNCTIONS

// create empty page
function createPage(pageId, width=1080, height=1920){
    const p = document.getElementById(pageId);
    p.style.display = "inline";
    const page = p.getContext("2d");
    
    //background
    page.fillStyle = "white";
    page.fillRect(0, 0, width, height);

    //font
    page.fillStyle = "white";
    page.font = "10px league_spartan_bold";
    return page;
};

// get image
const loadImage = async src => {
    const img = new Image();
    img.src = src;
    await img.decode();
    return img;
};

// create images on button press
const button = document.getElementById("confirm");
button.addEventListener("click", function(){
    // get data input
    const data_text = document.getElementById("work-data").value;

    // images to load
    const imagePreloads = [
        "https://raw.githubusercontent.com/soupbanana/AO3_wrapped/refs/heads/main/1.png",
    ];

    // ensure font and images are loaded
    document.fonts.load("12px league_spartan_bold").then(font => {
        Promise.all(imagePreloads.map(loadImage)).then(images => {
            // create images
            const showBounds = true;
            const red = "rgba(151,0,0)"

            //page 1
            const page1 = createPage("page-1");

            page1.fillStyle = "black";
            //textBox(page1, 540, 1080, 800, 400, data_text, showBounds);
            let testLayout = new Layout(page1, 540, 1080, 800, 800, splitCharsRegex, showBounds);
            testLayout.addText(data_text);
            testLayout.addBox(100);
            testLayout.addText("cats", 600, 100, .5);
            testLayout.addBox(100);
            testLayout.addText("rule", 400, -100, 2);
            testLayout.calculateLayout();
            testLayout.draw();

            //page 2
            const page2 = createPage("page-2");
            page2.drawImage(images[0], 0, 0, 1080, 1920);
            page2.fillStyle = "white";
            page2.fillRect(150, 540, 800, 1200);
            page2.fillStyle = "black";
            
            let page2Layout = new Layout(page2, 540, 1130, 800, 1320, splitCharsRegex, showBounds);
            page2Layout.addText("78", 800, 0, 4);
            page2Layout.addText("That's the number of works you've visited this year, amounting to");
            page2Layout.addBox(20, .5);
            page2Layout.addText("954,521", 800, 0, 3);
            page2Layout.addText("words", 800, 0, 1.5);
            page2Layout.addBox(40, .5);
            page2Layout.addText("that's a number of words. a pretty good number actually, idk. soooooooooo mnay. proud of you <3", 800, 0, .8);
            page2Layout.addBox(40, 1);
            page2Layout.addText("the longest one was");
            page2Layout.addText("Fic Name - good one", 800, 0, 1.5);
            page2Layout.addText("by Fick Arthur");
            page2Layout.addBox(20, .5);
            page2Layout.addText("with 237,628 words");
            page2Layout.addText("that's also a number of words", 800, 0, .8);
            page2Layout.calculateLayout();
            page2Layout.draw();
        });
    });
});
