let nature;

function setup() {
  createCanvas(windowWidth, 400);
  nature = new Walker();
}

function draw() {
  background(220, 5);
  nature.g_change();
  nature.s_change();
  nature.sky();
  nature.rain_fall();
  nature.rain_contain();
  nature.sun();
  nature.ground();
  nature.cloud();
  nature.c_float();
  nature.c_follow();
  nature.s_follow();
}
