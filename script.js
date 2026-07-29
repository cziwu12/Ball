const canvas = document.getElementById('myCanvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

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
    constructor(tText, tfont, tsize, tType, tX, tY, tcolor="#ffffff") {
        this.tText = tText;
        this.tfont = tfont;
        this.tsize = tsize;
        this.tType =tType;
        this.tX = tX;
        this.tY = tY;
        this.tcolor = tcolor;
    }

    draw(ctx) {
        ctx.font = `${this.tType} ${this.tsize} ${this.tfont}`;
        ctx.fillStyle = this.tcolor
        ctx.fillText(this.tText, this.tX, this.tY)
        console.log(this.tText, this.tX, this.tY)
    }
};

const circle = new ball(50, 100, innerHeight,);
const title = new text("Ball", "serif", "160px", "bold", 20, 260);

circle.draw(ctx);
title.draw(ctx);

ctx.font = "700 160px serif";
ctx.fillStyle = "white";

ctx.fillText('Ball', 20, 130);
