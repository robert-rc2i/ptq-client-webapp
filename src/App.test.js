import { render, screen } from '@testing-library/react';
import App from './App';

/**
 * Serves the getX responses captured from a real instance of Pianoteq in place of the JSON-RPC API.
 * @param {string} apiVersion is the folder under doc/pianoteq-api holding the captured responses
 * @param {Object} overrides maps a method name to a response, for methods without a capture in that folder
 */
function mockPianoteqApi(apiVersion, overrides = {}) {
    global.fetch = jest.fn(async (url, { body }) => {
        const { method } = JSON.parse(body);
        const payload = overrides[method] ?? require(`../doc/pianoteq-api/${apiVersion}/${method}.json`);
        return { ok: true, status: 200, statusText: 'OK', url, json: async () => payload };
    });
}

beforeAll(() => {
    // jsdom has no matchMedia, which react-bootstrap's Offcanvas needs
    window.matchMedia = window.matchMedia || (() => ({ matches: false, addListener() { }, removeListener() { }, addEventListener() { }, removeEventListener() { } }));
    window.scroll = () => { };
});

afterEach(() => {
    delete global.fetch;
});

test('renders every tab against a real Pianoteq 9 instance', async () => {
    mockPianoteqApi('9.1.2');
    render(<App />);

    expect(await screen.findByText('Bösendorfer VC Sombre', {}, { timeout: 3000 })).toBeInTheDocument();
    // All tabs and accordion bodies are mounted, so finding these means the whole page rendered
    expect(screen.getByText('Piano Sound')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Effects' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Note effects' })).toBeInTheDocument();
    expect(screen.getByText('Delay')).toBeInTheDocument();
    expect(screen.getByText('EQ #1')).toBeInTheDocument();
    // The v9 preset's effect slot 3 is empty, and v9 has no Output Mode
    expect(screen.queryByText('EQ #2')).not.toBeInTheDocument();
    expect(screen.queryByText('Binaural')).not.toBeInTheDocument();
    // Voicing parameters are locked in Stage, so the tab is hidden as it was with Pianoteq 8 Stage
    expect(screen.queryByRole('tab', { name: 'Voicing' })).not.toBeInTheDocument();
});

test('still renders against Pianoteq 8', async () => {
    const info = require('../doc/pianoteq-api/7.5.3/getInfo.json');
    info.result[0] = { ...info.result[0], version: '8.0.0' };
    mockPianoteqApi('8.0.0', {
        getInfo: info,
        getListOfPresets: require('../doc/pianoteq-api/9.1.2/getListOfPresets.json'),
        getMetronome: require('../doc/pianoteq-api/7.5.3/getMetronome.json'),
        getSequencerInfo: require('../doc/pianoteq-api/7.5.3/getSequencerInfo.json'),
    });
    render(<App />);

    expect(await screen.findByText('Piano Sound', {}, { timeout: 3000 })).toBeInTheDocument();
    expect(screen.getByText('Binaural')).toBeInTheDocument();
    expect(screen.getByText('EQ #2')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Voicing' })).toBeInTheDocument();
});
