const canvas = document.getElementById('myCanvas');
const ctx = canvas.getContext('2d');

class ball {
    constructor(radius, startx, starty, color="#ffffff") {
        this.radius = radius;
        this.startx = startx;
        this.starty = starty - radius;
        this.color = color;
    }

    draw(ctx) {
        ctx.beginPath();
        ctx.arc(this.startx, this.starty, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.closePath();
    }
};

class text {
    constructor(tText, tfont, tsize, tType, tX, tY, tcolor="#ffffff", tshadow=false, tshadowX, tshadowY) {
        this.tText = tText;
        this.tfont = tfont;
        this.tsize = tsize;
        this.tType =tType;
        this.tX = tX;
        this.tY = tY;
        this.tcolor = tcolor;
        this.tshadow = tshadow;
        this.tshadowX = tshadowX;
        this.tshadowY = tshadowY;
    }

    draw(ctx) {
        if (this.tshadow) {
            ctx.font = `${this.tType} ${this.tsize} ${this.tfont}`;
            ctx.fillStyle = "rgb(26,25,25)"
            ctx.fillText(this.tText, this.tshadowX, this.tshadowY);
        }
        ctx.font = `${this.tType} ${this.tsize} ${this.tfont}`;
        ctx.fillStyle = this.tcolor;
        ctx.fillText(this.tText, this.tX, this.tY);
    }
};

function repeating_gradient(startX, startY, width, height, pattern) {
    ctx.beginPath();
    ctx.rect(startX, startY, width, height);
    console.log(startX, startY, width, height);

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
};

function drawPixelBall(ctx, cx, cy, radius, pixelSize, color) {
  ctx.fillStyle = color;
  console.log(cx, cy);
  for (let y = -radius; y <= radius; y += pixelSize) {
    console.log(`y=${y}` );
    for (let x = -radius; x <= radius; x += pixelSize) {
        console.log(`${x}, ${y} x=${x}` );
      if (x * x + y * y <= radius * radius) {
        ctx.fillRect(cx + x, (cy-radius) + y, pixelSize, pixelSize);
      }
    }
  }
  console.log("AHHHHHHHHHHHHHHHHHHHHHHHHHHHH")
}

function shade3dBall(ctx, cx, cy, radius, pixelSize){
    const lightPosition = [40,-70,70];
    for (let y = -radius; y <= radius; y += pixelSize) {
        for (let x = -radius; x <= radius; x += pixelSize) {
            if (x*x + y*y > radius*radius) {
                continue;
            } else {
                const z = Math.sqrt(radius*radius - x*x - y*y);
                const normalVector = [(x / radius), (y / radius), (z / radius)];
                console.log(`normalVector: ${normalVector}`);

                const lightDirection = [
                    (lightPosition[0] - x), 
                    (lightPosition[1] - y), 
                    (lightPosition[2] - z)
                ];
                const ligthMagnitude = (Math.sqrt((lightPosition[0] - x)**2 + (lightPosition[1] - y)**2 + (lightPosition[2] - z)**2));

                const normalizedLightDirectionVector = [
                    (lightDirection[0] / ligthMagnitude), 
                    (lightDirection[1] / ligthMagnitude), 
                    (lightDirection[2] / ligthMagnitude)
                ];
                brightness = (normalVector[0] * normalizedLightDirectionVector[0]) + (normalVector[1] * normalizedLightDirectionVector[1]) + (normalVector[2] * normalizedLightDirectionVector[2]);
                //brightness = Math.max(0, ((normalVector[0] * normalLightDirectionVector[0]) + (normalVector[1] * normalLightDirectionVector[1]) + normalVector[2] * normalLightDirectionVector[2]));
                console.log(brightness);
                
                let shade;
                if (brightness >= 0.15) {
                    shade = "white";
                } else if (brightness >= -0.3) {
                    shade = "lightgray";
                } else if (brightness >= -0.57) {
                    shade = "rgb(110, 110, 110)";
                } else {
                    shade = "rgb(62, 62, 62)";
                }
                ctx.fillStyle = shade;
                ctx.fillRect(cx + x, (cy-radius) + y, pixelSize, pixelSize);

            }
        }
    }
}

const circle = new ball(60, 600, innerHeight);
const title = new text("Ball", "serif", "160px", "bold", 20, 130, "#ffffff",true, 25, 135);

const topGlitchBar = [
  { color: 'white', start: 0, end: 20 },
  { color: 'yellow', start: 20, end: 40 },
  { color: 'cyan', start: 40, end: 60 },
  { color: 'lime', start: 60, end: 80 },
  { color: 'magenta', start: 80, end: 100 },
  { color: 'red', start: 100, end: 120 },
  { color: 'rgb(76,0,255)', start: 120, end: 140 },
  { color: 'black', start: 140, end: 142 }
];

const bottomGlitchBar = [
  { color: 'rgb(55, 7, 169)', start: 0, end: 13 },
  { color: 'black', start: 13, end: 33 },
  { color: 'rgb(248, 3, 223)', start: 33, end: 53 },
  { color: 'rgb(250, 250, 2)', start: 53, end: 73 },
  { color: 'rgb(0, 247, 255)', start: 73, end: 93 },
  { color: 'black', start: 93, end: 113 },
  { color: 'white', start: 113, end: 133 }
];

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

circle.draw(ctx);
title.draw(ctx);


repeating_gradient(20, 150, 300, 15, topGlitchBar);
repeating_gradient(20, 165, 300, 7, bottomGlitchBar);
//drawPixelBall(ctx, 300, innerHeight, 60, 2, "#ffffff");
shade3dBall(ctx, 100, innerHeight, 60, 2);