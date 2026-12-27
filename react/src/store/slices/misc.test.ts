import { describe, expect, it, beforeEach } from 'vitest';
import { seedS, seedSField } from '../testSeed';
import {
getViewHist,
pushViewHistSlice,
shiftViewHistSlice,
setViewHistIdxSlice,
getViewHistIdx,
getViewHistSkip,
getChatReturn,
getGoogleEnrich,
getMapCity,
getMpickVista,
getPuterModels,
getPuterModelsAt,
getCompetencia,
getPropIncludeWeb,
getPropAiModel,
getRadarTool,
setViewHistSkipSlice,
getClfGen,
setClfGenSlice,
setPropTemplateSlice,
getPropTemplate,
syncChatReturnFromS,
setGoogleEnrichSlice,
setMapCitySlice,
setMpickVistaSlice,
setPuterModelsSlice,
setPuterModelsAtSlice,
setCompetenciaSlice,
setSmmSlice,
getSmm,
setPropIncludeWebSlice,
setPropAiModelSlice,
setRadarToolSlice,
__resetMiscForTests,
} from './misc';

beforeEach(() => {
seedS({});
__resetMiscForTests({});
});

describe('misc slice', () => {
it('viewHist array con push/shift espeja', () => {
pushViewHistSlice('a');
pushViewHistSlice('b');
shiftViewHistSlice();
expect(getViewHist()).toEqual(['b']);
expect(getViewHist()).toEqual(['b']);
setViewHistIdxSlice(0);
expect(getViewHistIdx()).toBe(0);
expect(getViewHistIdx()).toBe(0);
  });

it('bool/contador/objeto espejan', () => {
setViewHistSkipSlice(true);
expect(getViewHistSkip()).toBe(true);
setClfGenSlice(3);
expect(getClfGen()).toBe(3);
setPropTemplateSlice({ body: 'x' });
expect(getPropTemplate()).toEqual({ body: 'x' });
expect(getPropTemplate()).toEqual({ body: 'x' });
  });

it('sync adopta asignaciones directas a S', () => {
seedSField('_chatReturn', 'hub');
syncChatReturnFromS();
expect(getChatReturn()).toBe('hub');
  });

it('las 6 claves S57 espejan', () => {
setGoogleEnrichSlice({ busy: true, stop: false });
expect(getGoogleEnrich().busy).toBe(true);
setMapCitySlice({ name: 'C1' });
expect(getMapCity()?.name).toBe('C1');
setMpickVistaSlice('grid');
expect(getMpickVista()).toBe('grid');
setPuterModelsSlice(['m1']);
setPuterModelsAtSlice(123);
expect(getPuterModels()).toEqual(['m1']);
expect(getPuterModelsAt()).toBe(123);
setCompetenciaSlice({ count: 5 });
expect(getCompetencia()?.count).toBe(5);
  });

it('la cola S59 espeja (smm/propIncludeWeb/propAiModel/radarTool)', () => {
setSmmSlice({ providers: [], url: '', key: '', platFilter: 'all' });
expect(getSmm().platFilter).toBe('all');
expect(getSmm().url).toBe('');
setPropIncludeWebSlice(true);
expect(getPropIncludeWeb()).toBe(true);
setPropAiModelSlice('m1');
expect(getPropAiModel()).toBe('m1');
setRadarToolSlice('places');
expect(getRadarTool()).toBe('places');
  });

it('smm parcial hace merge (platFilter no borra providers)', () => {
setSmmSlice({ providers: [{ id: 'p' }], url: 'u', key: 'k' });
setSmmSlice({ platFilter: 'meta' });
expect(getSmm()).toMatchObject({ providers: [{ id: 'p' }], url: 'u', key: 'k', platFilter: 'meta' });
  });
});
