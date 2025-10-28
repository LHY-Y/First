class Walker {
  constructor() {
    this.water = [];
    this.s_pos = createVector(width / 5, height / 5);
    this.c_pos = createVector((width / 5) * 4, height / 5);
    this.acc = createVector(0, 0.1);

    this.g_r = 210;
    this.g_g = 180;
    this.g_b = 140;
    this.g_color = color(this.g_r, this.g_g, this.g_b);

    this.s_r = 135;
    this.s_g = 206;
    this.s_b = 235;
    this.s_color = color(this.s_r, this.s_g, this.s_b);

    this.w = 45;

    this.isWetEnough = false;
    this.isGreenEnough = false;
    this.isCloudy = false;
    this.isMovingSun = false;
    this.isMovingCloud = false;
  }

  sun() {
    fill("red");
    noStroke();
    circle(this.s_pos.x, this.s_pos.y, this.w - 5);
  }

  cloud() {
    fill("white");
    circle(this.c_pos.x, this.c_pos.y + 15, this.w);
    circle(this.c_pos.x + 25, this.c_pos.y, this.w);
    circle(this.c_pos.x - 25, this.c_pos.y, this.w);
    circle(this.c_pos.x, this.c_pos.y - 15, this.w);
  }
  ground() {
    fill(this.g_color);
    rect(0, (height / 5) * 4, width, height);
    noStroke();
  }
  sky() {
    background(this.s_color);
  }

  c_float() {
    if (!this.isMovingCloud) {
      // 구름이 드래그 중이 아니면 떠다님
      let wind = createVector(0.2, 0);
      this.c_pos.add(wind);
      if (this.c_pos.x > width) {
        this.c_pos.x = -25; // x는 초기화, y는 랜덤
        this.c_pos.y = random(0, (height / 5) * 4);
      }
    }
  }

  c_mouse() {
    let r = this.w / 2;
    let circles = [
      { x: this.c_pos.x, y: this.c_pos.y + 15 },
      { x: this.c_pos.x + 25, y: this.c_pos.y },
      { x: this.c_pos.x - 25, y: this.c_pos.y },
      { x: this.c_pos.x, y: this.c_pos.y - 15 },
    ];
    for (let c of circles) {
      let dx = mouseX - c.x;
      let dy = mouseY - c.y;
      if (dx * dx + dy * dy <= r * r) return true;
    }
    return false;
  }

  s_mouse() {
    let r = this.w / 2;
    let dx = mouseX - this.s_pos.x;
    let dy = mouseY - this.s_pos.y;
    if (dx * dx + dy * dy <= r * r) return true;
    return false;
  }

  c_follow() {
    // 아직 구름이 선택 안 됐을 때만 시작
    if (
      this.c_mouse() &&
      !this.isMovingSun &&
      !this.isMovingCloud &&
      mouseIsPressed
    ) {
      this.isMovingCloud = true;
    }

    if (this.isMovingCloud && mouseIsPressed) {
      let mouseVec = createVector(mouseX, mouseY);
      let dir = p5.Vector.sub(mouseVec, this.c_pos);
      this.c_pos.add(dir);
    }

    if (!mouseIsPressed) {
      this.isMovingCloud = false;
    }
  }

  s_follow() {
    // 구름이 움직이지 않을 때만 시작
    if (
      this.s_mouse() &&
      !this.isMovingCloud &&
      !this.isMovingSun &&
      mouseIsPressed
    ) {
      this.isMovingSun = true;
    }

    if (this.isMovingSun && mouseIsPressed) {
      let mouseVec = createVector(mouseX, mouseY);
      let dir = p5.Vector.sub(mouseVec, this.s_pos);
      this.s_pos.add(dir);
    }

    if (!mouseIsPressed) {
      this.isMovingSun = false;
    }
  }

  rain_contain() {
    if (mouseIsPressed && this.c_mouse() && !this.isMovingSun) {
      let n = 3;
      for (let i = 0; i < n; i++) {
        this.water.push({
          x: random(
            this.c_pos.x - 25 - this.w / 2,
            this.c_pos.x + 25 + this.w / 2
          ),
          y: random(this.c_pos.y - 15, this.c_pos.y + 15 + this.w / 2),
          speed: 2,
        });
      }
      if (!mouseIsPressed && !this.c_mouse()) {
        this.water = []; // 물방울 초기화
      }
    }
  }

  rain_fall() {
    for (let i = this.water.length - 1; i >= 0; i--) {
      let p = this.water[i];
      p.y += p.speed; // 아래로 이동
      p.speed += this.acc.y;
      fill("cornflowerblue");
      ellipse(p.x, p.y, 2, 10);
    }
  }

  g_change() {
    // 물방울이 땅에 닿으면 wet()
    for (let i = this.water.length - 1; i >= 0; i--) {
      let p = this.water[i];
      if (p.y >= (height / 5) * 4) {
        this.wet();
        this.water.splice(i, 1);
      }
    }

    //  땅이 충분히 젖었는지 확인
    let wet_limit = 118;
    let avgColor = (this.g_r + this.g_g + this.g_b) / 3;
    if (avgColor <= wet_limit) {
      this.isWetEnough = true;
    }

    // 구름이 해를 가리고 있는지 계산
    let distCS = dist(this.c_pos.x, this.c_pos.y, this.s_pos.x, this.s_pos.y);
    this.isCloudy = distCS < 50;

    // 해가 안 가려졌을 때, 땅이 젖었으면 초록색으로 변함
    if (this.isWetEnough && !mouseIsPressed && !this.isCloudy) {
      this.greenery();
    }

    // 해가 가려졌으면 다시 말라감
    if (this.isCloudy) {
      this.dry();
      this.isWetEnough = false;
    }
  }

  wet() {
    let target = color(150, 110, 80); // 짙은 브라운
    // 현재 색상(this.g_r, this.g_g, this.g_b)
    this.g_r += (red(target) - this.g_r) * 0.005;
    this.g_g += (green(target) - this.g_g) * 0.005;
    this.g_b += (blue(target) - this.g_b) * 0.005;
    this.g_color = color(this.g_r, this.g_g, this.g_b);
  }

  greenery() {
    let target = color(180, 230, 80); // 쨍한 연두색
    this.g_r += (red(target) - this.g_r) * 0.005;
    this.g_g += (green(target) - this.g_g) * 0.005;
    this.g_b += (blue(target) - this.g_b) * 0.005;
    this.g_color = color(this.g_r, this.g_g, this.g_b);
  }

  dry() {
    let target = color(210, 180, 140); // 기본 연한 갈색
    this.g_r += (red(target) - this.g_r) * 0.005;
    this.g_g += (green(target) - this.g_g) * 0.005;
    this.g_b += (blue(target) - this.g_b) * 0.005;
    this.g_color = color(this.g_r, this.g_g, this.g_b);
  }

  s_change() {
    let altitude = this.s_pos.y;
    let target;

    if (altitude <= height / 4) {
      target = color(135, 206, 235); // 하늘색
    } else if (altitude <= height / 2) {
      target = color(115, 150, 210); // 주황
    } else if (altitude <= (height / 5) * 4) {
      target = color(75, 100, 180); // 보라
    } else {
      target = color(25, 25, 112); // 진남색
    }

    this.s_r += (red(target) - this.s_r) * 0.005;
    this.s_g += (green(target) - this.s_g) * 0.005;
    this.s_b += (blue(target) - this.s_b) * 0.005;
    this.s_color = color(this.s_r, this.s_g, this.s_b);
  }
}
