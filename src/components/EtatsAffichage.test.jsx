
/* @vitest-environment jsdom */

import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import Chargement, { MessageErreur } from './EtatsAffichage';

afterEach(cleanup);

describe('EtatsAffichage', () => {
  it('affiche un message de chargement', () => {
    render(<Chargement />);

    expect(screen.getByRole('status')).toBeTruthy();
  });

  it('affiche un message en cas erreur', () => {
    render(<MessageErreur message="Erreur 502" />);

    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.getByText('Erreur 502')).toBeTruthy();
  });
});
