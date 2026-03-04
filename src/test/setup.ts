import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

// Global mock for mapbox-gl — WebGL is not available in jsdom
vi.mock('mapbox-gl', () => ({
    default: {
        Map: vi.fn(() => ({
            on: vi.fn(),
            off: vi.fn(),
            remove: vi.fn(),
            getCanvas: vi.fn(() => ({ style: {} })),
            resize: vi.fn(),
            setStyle: vi.fn(),
            getContainer: vi.fn(() => document.createElement('div')),
            project: vi.fn(),
            unproject: vi.fn(),
            queryRenderedFeatures: vi.fn(() => []),
        })),
        NavigationControl: vi.fn(),
        Marker: vi.fn(() => ({
            setLngLat: vi.fn().mockReturnThis(),
            addTo: vi.fn().mockReturnThis(),
            remove: vi.fn(),
            getElement: vi.fn(() => document.createElement('div')),
        })),
        Popup: vi.fn(() => ({
            setLngLat: vi.fn().mockReturnThis(),
            setHTML: vi.fn().mockReturnThis(),
            addTo: vi.fn().mockReturnThis(),
            remove: vi.fn(),
        })),
        LngLat: vi.fn(),
        LngLatBounds: vi.fn(),
    },
    Map: vi.fn(),
    NavigationControl: vi.fn(),
    Marker: vi.fn(),
}));

// Mock mapbox-gl CSS import
vi.mock('mapbox-gl/dist/mapbox-gl.css', () => ({}));

// Schema tests only need Sanity's schema helper identity behavior.
vi.mock('sanity', () => ({
    defineType: <T>(value: T) => value,
    defineField: <T>(value: T) => value,
    defineArrayMember: <T>(value: T) => value,
}));
