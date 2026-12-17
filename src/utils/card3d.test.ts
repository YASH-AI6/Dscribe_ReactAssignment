import { normaliseAngle, setCardPose } from './card3d';

describe('card3d', () => {
  it.each([
    [0, 0],
    [190, -170],
    [370, 10],
    [-200, 160],
  ])('normalises %s° to %s°', (input, expected) => {
    expect(normaliseAngle(input)).toBe(expected);
  });

  it('rotates the element and moves the sheen with the turn', () => {
    const card = document.createElement('div');
    setCardPose(card, 8, -14);
    expect(card.style.transform).toBe('rotateX(8deg) rotateY(-14deg)');

    const leftSheen = parseFloat(card.style.getPropertyValue('--sx'));
    setCardPose(card, 8, 14);
    const rightSheen = parseFloat(card.style.getPropertyValue('--sx'));
    expect(rightSheen).toBeGreaterThan(leftSheen);
  });

  it('ignores a missing element', () => {
    expect(() => setCardPose(null, 0, 0)).not.toThrow();
  });
});
