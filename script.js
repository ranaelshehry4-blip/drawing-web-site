const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

canvas.width = 900;
canvas.height = 500;

let drawing = false;
let tool = "draw";
let color = "#000";
let zoom = 1;

let startX, startY;

let history = [];
let step = -1;

function saveState(){
    step++;
    history = history.slice(0,step);
    history.push(ctx.getImageData(0,0,canvas.width,canvas.height));
}

canvas.addEventListener("mousedown", e=>{
    drawing = true;
    startX = e.offsetX;
    startY = e.offsetY;

    ctx.beginPath();
    ctx.moveTo(startX,startY);
});

canvas.addEventListener("mousemove", e=>{
    if(!drawing) return;

    ctx.lineWidth = brushSize.value;
    ctx.lineCap = "round";

    if(lineStyle.value==="dashed") ctx.setLineDash([5,5]);
    else ctx.setLineDash([]);

    ctx.strokeStyle = tool==="eraser" ? "#fff" : color;

    if(tool==="draw" || tool==="eraser"){
        ctx.lineTo(e.offsetX,e.offsetY);
        ctx.stroke();
    }
});

canvas.addEventListener("mouseup", e=>{
    drawing = false;

    let w = e.offsetX-startX;
    let h = e.offsetY-startY;

    ctx.strokeStyle = color;
    ctx.fillStyle = color;

    if(tool==="rect"){
        fillMode.value==="fill"
            ? ctx.fillRect(startX,startY,w,h)
            : ctx.strokeRect(startX,startY,w,h);
    }

    if(tool==="circle"){
        let r=Math.sqrt(w*w+h*h);
        ctx.beginPath();
        ctx.arc(startX,startY,r,0,Math.PI*2);
        fillMode.value==="fill"?ctx.fill():ctx.stroke();
    }

    if(tool==="line"){
        ctx.beginPath();
        ctx.moveTo(startX,startY);
        ctx.lineTo(e.offsetX,e.offsetY);
        ctx.stroke();
    }

    if(tool==="triangle"){
        ctx.beginPath();
        ctx.moveTo(startX,startY);
        ctx.lineTo(e.offsetX,e.offsetY);
        ctx.lineTo(startX*2-e.offsetX,e.offsetY);
        ctx.closePath();
        fillMode.value==="fill"?ctx.fill():ctx.stroke();
    }

    saveState();
});

/* Tool */
function setTool(t){
    tool=t;
    toolName.innerText=t;
}

/* Brush */
brushSize.oninput=()=> sizeValue.innerText=brushSize.value;

/* Color */
colorPicker.onchange=e=> color=e.target.value;

function setColor(c){
    color=c;

    document.querySelectorAll(".color-box").forEach(el=>{
        el.style.border="2px solid white";
    });

    event.target.style.border="3px solid black";
}

/* Gradient */
function setGradient(){
    let g=ctx.createLinearGradient(0,0,300,0);
    g.addColorStop(0,"red");
    g.addColorStop(1,"blue");
    color=g;
}

/* Undo */
function undo(){
    if(step<=0)return;
    step--;
    ctx.putImageData(history[step],0,0);
}

function redo(){
    if(step>=history.length-1)return;
    step++;
    ctx.putImageData(history[step],0,0);
}

/* Clear */
function clearCanvas(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    saveState();
}

/* Save */
function saveImage(){
    let a=document.createElement("a");
    a.download="drawing.png";
    a.href=canvas.toDataURL();
    a.click();
}

/* Zoom */
function zoomIn(){
    zoom+=0.1;
    canvas.style.transform=`scale(${zoom})`;
}

function zoomOut(){
    zoom-=0.1;
    canvas.style.transform=`scale(${zoom})`;
}

/* Upload */
document.getElementById("upload").addEventListener("change", function(e){
    const file=e.target.files[0];
    const img=new Image();

    img.onload=()=>{
        ctx.drawImage(img,0,0,canvas.width,canvas.height);
        saveState();
    };

    img.src=URL.createObjectURL(file);
});

/* Dark */
function toggleDark(){
    body.classList.toggle("dark");
}

/* Shortcuts */
document.addEventListener("keydown", e=>{
    if(e.key==="b") setTool("draw");
    if(e.key==="e") setTool("eraser");
    if(e.key==="r") setTool("rect");
    if(e.key==="c") setTool("circle");

    if(e.ctrlKey && e.key==="z") undo();
    if(e.ctrlKey && e.key==="y") redo();
});

saveState();