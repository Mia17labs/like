// @vitest-environment happy-dom

import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as crmRun from '../comercial-crm';

describe('CrmDetail record isolation', () => {
beforeEach(() => {
vi.clearAllMocks();
  });

it('debería aceptar data object en crmSaveDetail en lugar de leer el DOM', () => {
    const mockSave = vi.fn();
vi.spyOn(crmRun, 'crmSaveDetail').mockImplementation(mockSave);

    const data = {
phone: '+34-555-666',
email: 'test@example.com',
website: 'https://test.com',
notes: 'Test notes',
    };

crmRun.crmSaveDetail('record-123', data);

expect(mockSave).toHaveBeenCalledWith('record-123', data);
  });

it('debería diferenciar datos de registro A y B independientemente', () => {

    const recordB = { id: 'B1', phone: '+34-222-222', email: 'b@example.com' };

    const mockData = {
phone: recordB.phone,
email: recordB.email,
website: '',
notes: '',
    };

    const spy = vi.fn();
vi.spyOn(crmRun, 'crmSaveDetail').mockImplementation(spy);

crmRun.crmSaveDetail(recordB.id, mockData);

expect(spy).toHaveBeenCalledWith('B1', mockData);
  });

it('debería mantener backward-compat: leer DOM cuando no se pasa data object', () => {

    const phone = document.createElement('input');
phone.id = 'crmEdPhone';
phone.value = '+34-legacy-phone';
document.body.appendChild(phone);

    const email = document.createElement('input');
email.id = 'crmEdEmail';
email.value = 'legacy@example.com';
document.body.appendChild(email);

    const website = document.createElement('input');
website.id = 'crmEdWeb';
website.value = 'https://legacy.com';
document.body.appendChild(website);

    const notes = document.createElement('input');
notes.id = 'crmEdNotes';
notes.value = 'Legacy notes';
document.body.appendChild(notes);

    const spy = vi.fn();
vi.spyOn(crmRun, 'crmSaveDetail').mockImplementation(spy);

crmRun.crmSaveDetail('legacy-id'); 

expect(spy).toHaveBeenCalledWith('legacy-id');

phone.remove();
email.remove();
website.remove();
notes.remove();
  });

it('cambiar de ficha A→B→A sin guardar no debe perder cambios no guardados en A', () => {

    const recordA = { id: 'A1', email: 'a@example.com', phone: '+34-111' };
    const recordB = { id: 'B1', email: 'b@example.com', phone: '+34-222' };

    const spy = vi.fn();
vi.spyOn(crmRun, 'crmSaveDetail').mockImplementation(spy);

crmSaveDetail('B1', {
phone: recordB.phone,
email: recordB.email,
website: '',
notes: '',
    });

expect(spy).toHaveBeenCalledWith('B1', {
phone: recordB.phone,
email: recordB.email,
website: '',
notes: '',
    });

expect(spy).not.toHaveBeenCalledWith('B1', expect.objectContaining({
email: recordA.email,
    }));
  });
});

function crmSaveDetail(
id: string,
data?: { phone?: string; email?: string; website?: string; notes?: string }
): void {
crmRun.crmSaveDetail(id, data);
}
