export type Change = { field: string; oldValue: any; newValue: any };

export function diffObjects(oldObj: any, newObj: any, prefix = ''): Change[] {
  const changes: Change[] = [];
  const keys = new Set([...Object.keys(oldObj || {}), ...Object.keys(newObj || {})]);
  keys.forEach(k => {
    const oldVal = oldObj ? oldObj[k] : undefined;
    const newVal = newObj ? newObj[k] : undefined;
    const field = prefix ? `${prefix}.${k}` : k;
    if (typeof oldVal === 'object' && typeof newVal === 'object' && oldVal && newVal && !Array.isArray(oldVal)) {
      changes.push(...diffObjects(oldVal, newVal, field));
    } else if (Array.isArray(oldVal) || Array.isArray(newVal)) {
      // simple array compare - store full old/new
      if (JSON.stringify(oldVal) !== JSON.stringify(newVal)) {
        changes.push({ field, oldValue: oldVal, newValue: newVal });
      }
    } else if (oldVal !== newVal) {
      changes.push({ field, oldValue: oldVal, newValue: newVal });
    }
  });
  return changes;
}
