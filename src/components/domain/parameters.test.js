import { InstrumentParameters, isLockedParam, normaliseParamId } from './parameters';

// Real getParameters responses captured from each Pianoteq version
const v8Pro = require('../../../doc/pianoteq-api/8.0.0/getParameters.json').result;
const v8Stage = require('../../../doc/pianoteq-api/8.0.0/getParameters-stage.json').result;
const v9Stage = require('../../../doc/pianoteq-api/9.1.2/getParameters.json').result;

/** Every getter on InstrumentParameters that returns a parameter object */
const parameterGetters = Object.entries(Object.getOwnPropertyDescriptors(InstrumentParameters.prototype))
    .filter(([name, d]) => d.get && name !== 'isLidOff')
    .map(([name]) => name);

describe('normaliseParamId', () => {
    test.each([
        ['Volume', 'volume'],
        ['Reverb Pre-delay', 'reverb_pre_delay'],
        ['Effect[1].Param[1]', 'effect_1_param_1'],
        ['Harpsichord Register[1]', 'harpsichord_register_1'],
        ['Head.X', 'head_x'],
        ['effect_1_param_1', 'effect_1_param_1'],
    ])('%s -> %s', (id, expected) => {
        expect(normaliseParamId(id)).toBe(expected);
    });
});

describe('Pianoteq 9', () => {
    const params = new InstrumentParameters(v9Stage);

    test('resolves the renamed snake_case ids', () => {
        expect(params.volume.id).toBe('volume');
        expect(params.dynamics.id).toBe('dynamics');
        expect(params.reverbPreDelay.id).toBe('reverb_pre_delay');
        expect(params.delaySwitch.id).toBe('effect_1_switch');
        expect(params.nfxModulationPhaseLocked.id).toBe('nfx_lfo_phase_locked');
    });

    test('treats "(locked)" parameters as absent, like Pianoteq 8 Stage did', () => {
        expect(isLockedParam(v9Stage.find((p) => p.id === 'lid'))).toBe(true);
        expect(params.lid).toBeUndefined();
        expect(params.hammerHardnessPiano).toBeUndefined();
        expect(params.sbCutoff).toBeUndefined();
        expect(params.isLidOff).toBe(false);
    });

    test('has no Output Mode', () => {
        expect(params.outputMode).toBeUndefined();
    });

    test('finds effect parameters by name, not position', () => {
        expect(params.delayMix.id).toBe('effect_1_param_1');
        expect(params.delayPolarity.id).toBe('effect_1_param_5');
        // The v9 EQ has a band-type parameter after each band, so band 2 starts at param 5, not param 4
        expect(params.eq1Frequency2.id).toBe('effect_2_param_5');
        expect(params.eq1QFactor2.id).toBe('effect_2_param_7');
        expect(params.eq1Frequency3).toBeUndefined();
        // Slot 3 is empty in this preset
        expect(params.eq2Frequency1).toBeUndefined();
    });

    test('maps Cutoff Freq to impedance_cutoff when unlocked', () => {
        const unlocked = v9Stage.map((p) => ({ ...p, name: p.name.replace('(locked) ', '') }));
        expect(new InstrumentParameters(unlocked).sbCutoff.id).toBe('impedance_cutoff');
    });
});

describe('Pianoteq 8 still works', () => {
    test.each([['Pro', v8Pro], ['Stage', v8Stage]])('%s: every getter resolves to the same parameter as an exact id match', (_, data) => {
        const params = new InstrumentParameters(data);
        const legacy = new InstrumentParameters([]);
        // Rebuild the pre-v9 behaviour: exact-id lookup
        legacy.param = (id) => data.find((p) => p.id === id);
        legacy.effectParam = (slot, short) => data.find((p) => p.name === `Eff ${slot} ${short}`);
        parameterGetters.forEach((getter) => expect([getter, params[getter]?.id]).toEqual([getter, legacy[getter]?.id]));
    });

    test('effect parameters keep their v8 positions', () => {
        const params = new InstrumentParameters(v8Pro);
        expect(params.delayMix.id).toBe('Effect[1].Param[1]');
        expect(params.eq1Frequency2.id).toBe('Effect[2].Param[4]');
        expect(params.eq1Gain3.id).toBe('Effect[2].Param[8]');
        expect(params.eq2Frequency3.id).toBe('Effect[3].Param[7]');
        expect(params.outputMode.id).toBe('Output Mode');
    });
});
