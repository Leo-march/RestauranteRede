import { describe,it,expect } from 'vitest';
import { isConnectedGroup } from '../src/lib/grade';
import { calcularTotalCentavos } from '../src/lib/totals';
import { formatCentavos } from '../src/lib/currency';

describe('adjacência',()=>{
 it('aceita conectados horizontais e verticais',{timeout:1000},()=>{expect(isConnectedGroup([1,2])).toBe(true);expect(isConnectedGroup([1,2,3])).toBe(true);expect(isConnectedGroup([1,6])).toBe(true);});
 it('rejeita inválidos, repetidos e vazios',()=>{expect(isConnectedGroup([1,3])).toBe(false);expect(isConnectedGroup([5,6])).toBe(false);expect(isConnectedGroup([1,1])).toBe(false);expect(isConnectedGroup([0,1])).toBe(false);expect(isConnectedGroup([21])).toBe(false);expect(isConnectedGroup([])).toBe(false);});
});
describe('centavos',()=>{it('calcula inteiros',()=>{expect(calcularTotalCentavos([{quantidade:2,preco_unitario_centavos:1250},{quantidade:1,preco_unitario_centavos:500}])).toBe(3000);expect(formatCentavos(3000)).toContain('30');});});
