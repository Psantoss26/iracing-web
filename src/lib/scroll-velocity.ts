/** Velocidad del scroll que publica Lenis y lee el shader del hero. */
let velocity = 0;

export const setScrollVelocity = (value: number) => {
  velocity = value;
};

export const getScrollVelocity = () => velocity;
