class ball { 
    constructor(r, x, y, dx, dy, color="#ffffff", isgravity=true, isvelocityX=0, isvelocityY=0, isGlitched=false) {
        this.r = r;
        this.x = x;
        this.y = y - r;
        this.dx = dx; 
        this.dy = dy; 
        this.color = color;
        this.isgravity = isgravity;
        this.isvelocityX = isvelocityX;
        this.isvelocityY = isvelocityY;
        this.isGlitched = isGlitched;
    }

    draw(ctx) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.closePath();
    }

    shade(ctx, pixelSize, lightpos, time){
        const lightPosition = lightpos;

        const bayer4x4 = [
            [0.0/16,  8.0/16,  2.0/16, 10.0/16],
            [12.0/16, 4.0/16, 14.0/16,  6.0/16],
            [3.0/16, 11.0/16,  1.0/16,  9.0/16],
            [15.0/16, 7.0/16, 13.0/16,  5.0/16]
        ];

        const ditherSpread = 0.4;

        let glitch_prob = 0;
        let horizontal_shift = (this.isGlitched == true) ? randNum(15, -15) : 0;
        let horizontal_shift_height = randNum(10, 1);
        let gli_shade, missChunk_prob, localX, rgb_yShift;

        const rand_color = ['red', 'green', 'blue', 'cyan', 'magenta', 'magenta', 'magenta', 'yellow', 'rgb(111, 0, 255)', 'rgb(111, 0, 255)', 'rgb(111, 0, 255)', 'rgb(0, 255, 0)', 'rgb(0, 255, 0)', 'black', 'black', 'white', 'white']

        /*
        let vertical_slice = [];

        if (this.isGlitched == true) {
            const vertical_shift_slice = randNum(4, 2);
            let sliceStart = -(this.r) - 20;

            for (let i=0; i < vertical_shift_slice; i++) {
                const width = randNum(60, 30);
                const vertical_shift = randNum(16, -16);

                vertical_slice.push({
                    start: sliceStart,
                    end: sliceStart + width,
                    vertical_shift: vertical_shift
                });

                sliceStart += width;
            }
        }*/

        for (let y = -(this.r) - 4; y <= this.r; y += pixelSize) {
            if (this.isGlitched == true) {
                glitch_prob = randNum(5, 1);
                if (glitch_prob == 2 && horizontal_shift_height <= 0) {
                    horizontal_shift = randNum(15, -15);
                    horizontal_shift_height = randNum(10, 1);
                    gli_shade = rand_color[Math.floor(Math.random() * rand_color.length)];
                    missChunk_prob = randNum(10, 1);
                    rgb_yShift = randNum(5, 0);

                } 
            } else {
                horizontal_shift = 0;
            }

            for (let x = -(this.r)-200 - horizontal_shift; x <= (this.r)+200 + horizontal_shift; x += pixelSize) {
                let check, brightness, ditherBrightness;
                let yshift = 0;
                /*if (this.isGlitched) {
                    for (let slice of vertical_slice) {
                        if (x >= slice.start && x < slice.end) {
                            yshift = slice.vertical_shift;
                            break;
                        }
                    }
                }*/

                const screenX = Math.floor(this.x + x / pixelSize);
                const screenY = Math.floor(this.y + y / pixelSize);

                const bayerX = ((screenX % 4) + 4) % 4;
                const bayerY = ((screenY % 4) + 4) % 4;

                const ditherValue = (bayer4x4[bayerY][bayerX] - 0.5) * ditherSpread;

                const d2 = x*x + 200 + y*y + 200;
                
                if (d2 > ((this.r)*(this.r) + 340)) {
                    continue;
                } else if (d2 > (this.r)*(this.r)) {
                    check = false;
                    const d = Math.sqrt(d2);
                    const px = x * (this.r) / d;
                    const py = y * (this.r) / d;
                    const pz = Math.sqrt(Math.max(0, (this.r)*(this.r) - px*px - py*py));
                    const outline_vector = normalizeVector([px, py, pz], this.r);
                    const worldX = this.x + px;
                    const worldY = this.y + py;
                    const worldZ = pz;
                    const lightVector = [
                        lightPosition[0] - worldX,
                        lightPosition[1] - worldY,
                        lightPosition[2] - worldZ
                    ];
                    const lightMagnitude = Math.sqrt(
                        lightVector[0]**2 +
                        lightVector[1]**2 +
                        lightVector[2]**2
                    );
                    const lightDir = normalizeVector(lightVector, lightMagnitude); 
                    brightness = (outline_vector[0] * lightDir[0]) + (outline_vector[1] * lightDir[1]) + (outline_vector[2] * lightDir[2]);
                } else {
                    check = true;
                    const z = Math.sqrt((this.r)*(this.r) - x*x - y*y);
                    const surface_vector = normalizeVector([x, y, z], this.r);
                    const worldX = this.x + x;
                    const worldY = this.y + y;
                    const worldZ = z;
                    const lightVector = [
                        lightPosition[0] - worldX, 
                        lightPosition[1] - worldY,
                        lightPosition[2] - worldZ 
                    ];
                    const lightMagnitude = Math.sqrt(
                        lightVector[0]**2 +
                        lightVector[1]**2 +
                        lightVector[2]**2
                    );
                    const lightDir = normalizeVector(lightVector, lightMagnitude); 
                    brightness = (surface_vector[0] * lightDir[0]) + (surface_vector[1] * lightDir[1]) + (surface_vector[2] * lightDir[2]);
                }
                ditherBrightness = brightness + ditherValue;

                let shade;
                if (!check) { 
                    if (ditherBrightness >= 0.9) { 
                        shade = "white"; 
                    } else if (ditherBrightness >= 0.5) {
                        shade = "lightgray"; 
                    } else if (ditherBrightness >= 0) { 
                        shade = "rgb(110, 110, 110)"; 
                    } else { 
                        shade = "rgb(62, 62, 62)"; 
                    }; 
                } else { 
                    if (ditherBrightness >= 0.45) { 
                        shade = "white"; 
                    } else if (ditherBrightness >= 0.05) {
                        shade = "lightgray"; 
                    } else if (ditherBrightness >= -0.3) { 
                        shade = "rgb(110, 110, 110)"; 
                    } else { 
                        shade = "rgb(62, 62, 62)"; } 
                };
                ctx.fillStyle = shade;

                ctx.fillRect(this.x + x + horizontal_shift, this.y + y + yshift, pixelSize, pixelSize);          
                
                if (this.isGlitched == true) {
                    ctx.fillStyle = gli_shade;
                    ctx.fillRect(this.x + x + horizontal_shift, this.y + y + rgb_yShift, pixelSize, pixelSize);
                }
                
                localX = x;

            }
            horizontal_shift_height -= 1;

            
            if (this.isGlitched == true) {
                if (missChunk_prob == 5) {
                    ctx.globalCompositeOperation = "destination-out";
                    ctx.fillRect(randNum((this.x + localX), (this.x - (localX-50))), randNum((this.y + y), (this.y - y+50)), randNum(this.r, 1), randNum(this.r, 1));
                    ctx.globalCompositeOperation = "source-over";
                    ctx.fillStyle = gli_shade;
                    ctx.fillRect(randNum((this.x + localX), (this.x - localX)), randNum((this.y + y), (this.y - (y+50))), randNum(this.r/2, 1), randNum(this.r/2, 1));                        
                }
            }
            

        }
    }

    gravity(dx, dy) {
        if (this.x + dx + this.dx > canvas.width - this.r || this.x + dx + this.dx < this.r) {
            this.dx = -this.dx * 0.8;
        };
        
        if (this.y + dy + this.dy > canvas.height - this.r || this.y + dy + this.dy < this.r) {
            this.dy = -this.dy * 0.8;
        } else {
            this.dy += 1;
        };

        this.x += this.dx;
        this.y += this.dy;
    }

    velocity(preMousePos, curMousePos, preTimeStamp, curTimeStamp, velocityXLimit, velocityYLimit) {
        const distanceX = curMousePos.x - preMousePos.x;
        const distanceY = curMousePos.y - preMousePos.y;
        const time = curTimeStamp - preTimeStamp;

        this.isvelocityX = distanceX / time;
        this.isvelocityY = distanceY / time;

        if (this.isvelocityX > velocityXLimit) {
            this.isvelocityX = velocityXLimit;
        } else if (this.isvelocityX < -velocityXLimit) {
            this.isvelocityX = -velocityXLimit;
        };

        if (this.isvelocityY > velocityYLimit) {
            this.isvelocityY = velocityYLimit;
        } else if (this.isvelocityY < -velocityYLimit) {
            this.isvelocityY = -velocityYLimit;
        };
        
        this.dx = this.isvelocityX * 16.67;
        this.dy = this.isvelocityY * 16.67;


    }

    dragLimit(mousePos) {
        if (mousePos.y + this.r > innerHeight - 65) {
            this.y = mousePos.y - this.r;
        } else if (mousePos.y - this.r < 0) {
            this.y = mousePos.y + this.r;
        } else {
            this.y = mousePos.y;
        }

        if (mousePos.x + this.r > innerWidth) {
            this.x = mousePos.x - this.r;
        } else if (mousePos.x - this.r < 0) {
            this.x = mousePos.x + this.r;
        } else {
            this.x = mousePos.x;
        }
    }
};

class text {
    constructor(tText, tfont, tsize, tType, tAlign="left", tX, tY, tcolor="#ffffff", tshadow=false, tshadowX, tshadowY) {
        this.tText = tText;
        this.tfont = tfont;
        this.tsize = tsize;
        this.tType =tType;
        this.tAlign = tAlign;
        this.tX = tX;
        this.tY = tY;
        this.tcolor = tcolor;
        this.tshadow = tshadow;
        this.tshadowX = tshadowX;
        this.tshadowY = tshadowY;
    }

    draw(ctx) {
        if (this.tshadow) {
            ctx.textAlign = this.tAlign;
            ctx.font = `${this.tType} ${this.tsize} ${this.tfont}`;
            ctx.fillStyle = "rgb(26,25,25)"
            ctx.fillText(this.tText, this.tshadowX, this.tshadowY);
        }
        ctx.font = `${this.tType} ${this.tsize} ${this.tfont}`;
        ctx.fillStyle = this.tcolor;
        ctx.textAlign = this.tAlign;
        ctx.fillText(this.tText, this.tX, this.tY);
    }

};

function repeating_gradient(startX, startY, width, height, pattern) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(startX, startY, width, height);

    ctx.shadowColor = 'rgb(26, 25, 25)';
    ctx.shadowOffsetX = 5;
    ctx.shadowOffsetY = 5;

    let currentX = 0;  
    let last_pixel_x = 0;

    while (currentX < width) {
        for (let p of pattern) {
            let sliceWidth = p.end - p.start;
            if (currentX + sliceWidth > width) {
                sliceWidth = width - currentX;
            } 
            
            ctx.fillStyle = p.color;
            ctx.fillRect(startX + currentX, startY, sliceWidth, height);
            
            currentX += sliceWidth;
            if (currentX >= width) break;
        }
    }

    ctx.shadowColor = 'transparent';
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;

    ctx.restore(); 
};

function randNum(max, min) {
    return Math.floor(Math.random() * (max - (min) + 1)) + (min);
}

function normalizeVector(vector, magnitude) {
    normalized_vector =  [(vector[0] / magnitude), (vector[1] / magnitude), (vector[2] / magnitude)];
    return normalized_vector;
};

const canvas = document.getElementById('myCanvas');
const ctx = canvas.getContext('2d');

const lightpos = [innerWidth/2, -30, 250];
const myDate = new Date();

let is_start = false;
let mousePos = {x: undefined, y: undefined}, preMousePos = {x: undefined, y: undefined}, curMousePos = {x: undefined, y: undefined};
let title, ct_start, topGlitchBar, bottomGlitchBar;
let circle1, dx, dy, velocityXLimit, velocityYLimit, iniCircleX, iniCircleY, preTimeStamp, curTimeStamp, time;

function init() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    isDragging = false;

    title = new text("Ball", "serif", "160px", "bold", "left", 20, 130, "#ffffff",true, 25, 135);
    ct_start = new text("click anywhere to start", "Arial", "20px", "", "center", innerWidth/2, innerHeight - 50, "#e2e2e2", true, (innerWidth/2) + 2, innerHeight-47);

    topGlitchBar = [
    { color: 'white', start: 0, end: 20 },
    { color: 'yellow', start: 20, end: 40 },
    { color: 'cyan', start: 40, end: 60 },
    { color: 'lime', start: 60, end: 80 },
    { color: 'magenta', start: 80, end: 100 },
    { color: 'red', start: 100, end: 120 },
    { color: 'rgb(76,0,255)', start: 120, end: 140 },
    { color: 'black', start: 140, end: 142 }
    ];

    bottomGlitchBar = [
    { color: 'rgb(55, 7, 169)', start: 0, end: 13 },
    { color: 'black', start: 13, end: 33 },
    { color: 'rgb(248, 3, 223)', start: 33, end: 53 },
    { color: 'rgb(250, 250, 2)', start: 53, end: 73 },
    { color: 'rgb(0, 247, 255)', start: 73, end: 93 },
    { color: 'black', start: 93, end: 113 },
    { color: 'white', start: 113, end: 133 }
    ];

    iniCircleX = (innerWidth/5)*4;
    iniCircleY = 120;
    dx = -1;
    dy = 2;
    velocityXLimit = 1.5;
    velocityYLimit = 1.5;
    time = 30;

    circle1 = new ball(60, iniCircleX, iniCircleY, dx, dy);
}

function update() {
    animate();

    title.draw(ctx);
    repeating_gradient(20, 150, 300, 15, topGlitchBar);
    repeating_gradient(20, 165, 300, 7, bottomGlitchBar);

    //circle1.draw(ctx);
    circle1.shade(ctx, 2, lightpos, time);
    time -= 1;
    if (time == 0) {
        time = Math.floor(Math.random() * (60 - 20 + 1)) + 20;
    }

    window.requestAnimationFrame(update);
}

function animate() {
    if (!is_start) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (isDragging == false) {
        circle1.gravity(dx, dy);
    }
}

init();

title.draw(ctx);
repeating_gradient(20, 150, 300, 15, topGlitchBar);
repeating_gradient(20, 165, 300, 7, bottomGlitchBar);
ct_start.draw(ctx);
    
canvas.addEventListener("click", () => {
    if (is_start == false) {
        is_start = true;
        update();
    }
})

function getMousePos(canvas, e) {
    const rectBounds = canvas.getBoundingClientRect();
    return {
        x: e.clientX - rectBounds.left,
        y: e.clientY - rectBounds.top
    }
} 

function isInside(mousePos, circlePos) {
    let distanceX = mousePos.x - circlePos.x;
    let distanceY = mousePos.y - circlePos.y;

    return (distanceX * distanceX + distanceY * distanceY) <= (circlePos.r * circlePos.r)

}

canvas.addEventListener("mousedown", (e) => {
    if (isInside(mousePos, circle1)) {
        isDragging = true;
        mousePos = getMousePos(canvas, e);
        preMousePos = mousePos;
        preTimeStamp = Date.now();
    }
    
})

canvas.addEventListener("mousemove", (e) => {
    mousePos = getMousePos(canvas, e);
    if (!isDragging) return;
    curMousePos = mousePos;
    curTimeStamp = Date.now();
    circle1.dragLimit(mousePos);
    circle1.velocity(preMousePos, curMousePos, preTimeStamp, curTimeStamp, velocityXLimit, velocityYLimit)
    preMousePos = curMousePos;
    preTimeStamp = curTimeStamp;
})  

canvas.addEventListener("mouseup", (e) => {
    isDragging = false;
    preMousePos = 0;
    curMousePos = 0;
})

canvas.addEventListener("dblclick", (e) => {
    if (isInside(mousePos, circle1)) {
        circle1.isGlitched = true;
        clearTimeout(circle1.glitchTimeout)
        circle1.dy += 7;

        circle1.glitchTimeout = setTimeout(() => {
            circle1.isGlitched = false;
        }, 1000)  
    }
})


