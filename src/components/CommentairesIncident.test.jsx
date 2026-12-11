/* @vitest-environment jsdom */
import {
  afterEach, beforeEach, describe, expect, it, vi,
} from 'vitest';
import {
  cleanup, fireEvent, render, screen,
} from '@testing-library/react';
import { api } from '../api/client';
import CommentairesIncident from './CommentairesIncident';

const commentaire = {
  id: 1,
  auteur: 'Jonathan',
  contenu: 'Le poste fonctionne correctement.',
  dateCreation: '2026-12-10T20:00:00Z',
};

function remplirFormulaire() {
  fireEvent.change(screen.getByLabelText('Votre nom'), {
    target: { value: 'Jonathan' },
  });

  fireEvent.change(screen.getByLabelText('Nouveau commentaire'), {
    target: { value: commentaire.contenu },
  });
}

beforeEach(() => {
  vi.spyOn(api, 'listerCommentaires').mockResolvedValue([]);
  vi.spyOn(api, 'ajouterCommentaire').mockResolvedValue(commentaire);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('CommentairesIncident', () => {
  it('affiche les commentaires horodatés du serveur', async () => {
    vi.mocked(api.listerCommentaires).mockResolvedValue([commentaire]);

    render(<CommentairesIncident incidentId="42" />);

    const contenu = await screen.findByText(commentaire.contenu);

    expect(contenu).toBeTruthy();
    expect(screen.getByText('Jonathan')).toBeTruthy();
    expect(contenu.closest('article').querySelector('time')
      .getAttribute('datetime')).toBe(commentaire.dateCreation);
    expect(api.listerCommentaires).toHaveBeenCalledWith('42');
  });

  it('affiche un message lorsque la liste est vide', async () => {
    render(<CommentairesIncident incidentId="42" />);

    expect(await screen.findByText(
      'Aucun commentaire pour cet incident.'
    )).toBeTruthy();
  });

  it('désactive le bouton si le formulaire est vide', async () => {
    render(<CommentairesIncident incidentId="42" />);

    await screen.findByText('Aucun commentaire pour cet incident.');

    expect(screen.getByRole('button', {
      name: 'Ajouter le commentaire',
    }).disabled).toBe(true);
  });

  it('ajoute un commentaire et actualise la liste', async () => {
    vi.mocked(api.listerCommentaires)
      .mockResolvedValueOnce([])
      .mockResolvedValue([commentaire]);

    render(<CommentairesIncident incidentId="42" />);

    await screen.findByText('Aucun commentaire pour cet incident.');

    remplirFormulaire();

    fireEvent.click(screen.getByRole('button', {
      name: 'Ajouter le commentaire',
    }));

    const article = await screen.findByRole('article');
    expect(article.textContent).toContain(commentaire.contenu);

    expect(api.ajouterCommentaire).toHaveBeenCalledWith('42', {
      auteur: commentaire.auteur,
      contenu: commentaire.contenu,
    });

    expect(api.listerCommentaires).toHaveBeenCalledTimes(2);
    expect(screen.getByLabelText('Nouveau commentaire').value).toBe('');
  });

  it('affiche une erreur si la lecture échoue', async () => {
    vi.mocked(api.listerCommentaires)
      .mockRejectedValue(new Error('Erreur 503'));

    render(<CommentairesIncident incidentId="42" />);

    expect((await screen.findByRole('alert'))
      .textContent).toContain('Erreur 503');
  });

  it('conserve le commentaire saisi si son envoi échoue', async () => {
    vi.mocked(api.ajouterCommentaire)
      .mockRejectedValue(new Error('Envoi impossible'));

    render(<CommentairesIncident incidentId="42" />);

    await screen.findByText('Aucun commentaire pour cet incident.');

    remplirFormulaire();

    fireEvent.click(screen.getByRole('button', {
      name: 'Ajouter le commentaire',
    }));

    expect((await screen.findByRole('alert'))
      .textContent).toContain('Envoi impossible');

    expect(screen.getByLabelText('Nouveau commentaire').value)
      .toBe(commentaire.contenu);
  });
});
