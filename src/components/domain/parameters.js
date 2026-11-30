export function getSwitchToBooleanValue(switchValue) {
    const v = switchValue && switchValue === "On" ? true : false;
    return v;
}

const LOCKED_PREFIX = "(locked) ";

/**
 * Normalises a parameter id so that ids from every Pianoteq version compare equal.
 *
 * Pianoteq 9 renamed every parameter id to snake_case, e.g. "Volume" -> "volume",
 * "Effect[1].Param[1]" -> "effect_1_param_1" and "Reverb Pre-delay" -> "reverb_pre_delay".
 * The v9 ids are exactly the older ids lower-cased with each run of other characters
 * replaced by "_", so normalising both sides lets the same lookup work on v7, v8 and v9.
 * @param {string} id is a parameter id from any version of Pianoteq
 * @returns the snake_case form of the id
 */
export function normaliseParamId(id = "") {
    return id.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
}

/**
 * @param {Object} param as returned by getParameters
 * @returns true when the parameter is locked by the Pianoteq edition (e.g. Stage).
 * Pianoteq 8 left locked parameters out of getParameters; Pianoteq 9 lists them with a "(locked) " name prefix.
 */
export function isLockedParam(param) {
    return Boolean(param?.name?.startsWith(LOCKED_PREFIX));
}

export class InstrumentParameters {
    constructor(params = []) {
        this.parameters = params;
        // Locked parameters are treated as absent so the UI hides their controls, as it did with Pianoteq 8 Stage
        const available = this.parameters.filter((e) => !isLockedParam(e));
        this.paramsByIds = new Map(available.map((e) => [normaliseParamId(e.id), e]));
        this.paramsByNames = new Map(available.map((e) => [e.name, e]));
    }

    /**
     * @param {string} id of the parameter, in any Pianoteq version's format
     * @returns the parameter, or undefined when this instance of Pianoteq does not expose it
     */
    param(id) {
        return this.paramsByIds.get(normaliseParamId(id));
    }

    /**
     * Effect slots hold whichever effect the preset loaded, and their parameter ids are positional
     * (effect_2_param_4 is a frequency in one EQ layout and a band type in another), so effect
     * parameters are looked up by their display name, e.g. "Eff 2 PEQ1F", which is stable across versions.
     * @param {number} slot is the effect slot (1 to 3)
     * @param {string} shortName is the effect's parameter short name, e.g. "DelMix" or "PEQ1F"
     * @returns the parameter, or undefined when the slot does not hold an effect with that parameter
     */
    effectParam(slot, shortName) {
        return this.paramsByNames.get(`Eff ${slot} ${shortName}`);
    }

    //Output parameters
    get dynamics() {
        return this.param("Dynamics");
    }

    get volume() {
        return this.param("Volume");
    }

    get outputMode() {
        return this.param("Output Mode");
    }

    get condition() {
        return this.param("Condition");
    }

    get lid() {
        return this.param("Lid")
    }

    get isLidOff() {
        return this.lid?.text === "Off";
    }

    get lidPosition() {
        return this.param("Lid Position")
    }

    // Voicing parameters
    get hammerHardnessPiano() {
        return this.param("Hammer Hardness Piano");
    }

    get hammerHardnessMezzo() {
        return this.param("Hammer Hardness Mezzo");
    }

    get hammerHardnessForte() {
        return this.param("Hammer Hardness Forte");
    }

    get hammerNoise() {
        return this.param("Hammer Noise");
    }

    get strikePoint() {
        return this.param("Strike Point");
    }

    get softPedalSmoothing() {
        return this.param("Soft Level");
    }

    // Effects parameters
    get postFxGain() {
        return this.param("Post Effect Gain");
    }

    //Delay section
    get delaySwitch() {
        return this.param("Effect[1].Switch");
    }
    get delayMix() {
        return this.effectParam(1, "DelMix");
    }
    get delayTime() {
        return this.effectParam(1, "DelTime");
    }
    get delayFeedback() {
        return this.effectParam(1, "DelFb");
    }
    get delayTone() {
        return this.effectParam(1, "DelTone");
    }
    get delayPolarity() {
        return this.effectParam(1, "DelPol");
    }

    // Equalizer #1
    get eq1() {
        return this.param("Effect[2].Switch");
    }
    get eq1Frequency1() {
        return this.effectParam(2, "PEQ1F");
    }
    get eq1Gain1() {
        return this.effectParam(2, "PEQ1G");
    }
    get eq1QFactor1() {
        return this.effectParam(2, "PEQ1Q");
    }
    get eq1Frequency2() {
        return this.effectParam(2, "PEQ2F");
    }
    get eq1Gain2() {
        return this.effectParam(2, "PEQ2G");
    }
    get eq1QFactor2() {
        return this.effectParam(2, "PEQ2Q");
    }
    get eq1Frequency3() {
        return this.effectParam(2, "PEQ3F");
    }
    get eq1Gain3() {
        return this.effectParam(2, "PEQ3G");
    }

    // Equalizer #2
    get eq2() {
        return this.param("Effect[3].Switch");
    }
    get eq2Frequency1() {
        return this.effectParam(3, "PEQ1F");
    }
    get eq2Gain1() {
        return this.effectParam(3, "PEQ1G");
    }
    get eq2QFactor1() {
        return this.effectParam(3, "PEQ1Q");
    }
    get eq2Frequency2() {
        return this.effectParam(3, "PEQ2F");
    }
    get eq2Gain2() {
        return this.effectParam(3, "PEQ2G");
    }
    get eq2QFactor2() {
        return this.effectParam(3, "PEQ2Q");
    }
    get eq2Frequency3() {
        return this.effectParam(3, "PEQ3F");
    }
    get eq2Gain3() {
        return this.effectParam(3, "PEQ3G");
    }

    //Reverb section
    get reverbSwitch() {
        return this.param("Reverb Switch");
    }
    get reverbMix() {
        return this.param("Reverb Mix");
    }
    get reverbDuration() {
        return this.param("Reverb Duration");
    }
    get reverbRoomDimensions() {
        return this.param("Room Dimensions");
    }
    get reverbPreDelay() {
        return this.param("Reverb Pre-delay");
    }
    get reverbEarlyReflections() {
        return this.param("Reverb Early Reflections");
    }
    get reverbTone() {
        return this.param("Reverb Tone");
    }

    // Note effects
    get nfxAttackEnvelope() {
        return this.param("Attack Envelope");
    }

    // Note effects - Modulation
    get nfxModulationRate() {
        return this.param("NFX Lfo Rate");
    }
    get nfxModulationOnsetDuration() {
        return this.param("NFX Onset Duration");
    }
    get nfxModulationShape() {
        return this.param("NFX Lfo Shape");
    }
    get nfxModulationShapeSkew() {
        return this.param("NFX Lfo Skew");
    }
    get nfxModulationPhase() {
        return this.param("NFX Lfo Phase");
    }
    get nfxModulationPhaseLocked() {
        return this.param("NFX Lfo Phase Locked");
    }

    //Note effects - Vibrato
    get nfxVibratoDepth() {
        return this.param("NFX Vibrato");
    }
    get nfxVibratoOffset() {
        return this.param("NFX Vibrato Offset");
    }

    //Note effects - Tremolo
    get nfxTremoloDepth() {
        return this.param("NFX Tremolo Depth");
    }
    get nfxTremoloPhase() {
        return this.param("NFX Tremolo Phase");
    }

    // Design parameters
    get sbImpedance() {
        return this.param("Impedance");
    }

    get sbCutoff() {
        return this.param("Cutoff Freq") ?? this.param("impedance_cutoff"); // Renamed in Pianoteq 9
    }

    get sbQFactor() {
        return this.param("Q Factor");
    }

    get stringLength() {
        return this.param("String Length");
    }

    get sympatheticResonance() {
        return this.param("Sympathetic Resonance");
    }

    get duplexScale() {
        return this.param("Duplex Scale Resonance");
    }

    get bloomingEnergy() {
        return this.param("Blooming Energy");
    }

    get bloomingInertia() {
        return this.param("Blooming Inertia");
    }

    //Spectrum profile
    get spectrumProfile1() {
        return this.param("Profil[1]");
    }

    get spectrumProfile2() {
        return this.param("Profil[2]");
    }

    get spectrumProfile3() {
        return this.param("Profil[3]");
    }

    get spectrumProfile4() {
        return this.param("Profil[4]");
    }

    get spectrumProfile5() {
        return this.param("Profil[5]");
    }

    get spectrumProfile6() {
        return this.param("Profil[6]");
    }

    get spectrumProfile7() {
        return this.param("Profil[7]");
    }

    get spectrumProfile8() {
        return this.param("Profil[8]");
    }

    //Piano action
    get damperNoise() {
        return this.param("Damper Noise");
    }

    get damperPosition() {
        return this.param("Damper Position");
    }

    get lastDamperNote() {
        return this.param("Last Damper");
    }

    get sustainPedalNoise() {
        return this.param("Pedal Noise");
    }

    get keyReleaseNoise() {
        return this.param("Key Release Noise");
    }

    get damperDuration() {
        return this.param("Damping Duration");
    }

    get mute() {
        return this.param("Mute");
    }

    //Mallet bounce
    get bounceSwitch() {
        return this.param("Bounce Switch");
    }
        
    get bounceSync() {
        return this.param("Bounce Sync");
    }

    get bounceDelay() {
        return this.param("Bounce Delay");
    }

    get bounceDelayLoss() {
        return this.param("Bounce Delay Loss");
    }

    get bounceVelocity() {
        return this.param("Bounce Velocity Sensitivity");
    }

    get bounceVelocityLoss() {
        return this.param("Bounce Velocity Loss");
    }

    get bounceHumanization() {
        return this.param("Bounce Humanization");
    }
}