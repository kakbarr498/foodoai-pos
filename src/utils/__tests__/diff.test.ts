import { diffObjects } from '../diff';

describe('diffObjects', () => {
  test('detects changed fields', () => {
    const a = { name: 'x', price: 1, props: { s: 'a' } };
    const b = { name: 'x', price: 2, props: { s: 'b' } };
    const changes = diffObjects(a, b);
    expect(changes.find((c: any) => c.field === 'price')).toBeTruthy();
    expect(changes.find((c: any) => c.field === 'props.s')).toBeTruthy();
  });
});
