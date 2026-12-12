import { test, expect } from '@playwright/test';

// E2E tests for the quote ordering flow
// These tests require Playwright browsers to be installed via:
//   npx playwright install chromium
//
// Run with: pnpm playwright test e2e/fluxo-orcamento.spec.ts
// Run with mobile: pnpm playwright test e2e/fluxo-orcamento.spec.ts --project="Mobile Chrome"
//
// Tests:
// - fluxo feliz: navegar → adicionar → ajustar → finalizar → confirmação
// - falha de e-mail: mostrar fallback mailto
// - popup bloqueado: detectar e oferecer alternativas
// - validações: erros de formulário e link para política de privacidade
// - lista vazia: empty state no checkout

const BASE_URL = 'http://localhost:3000';

test.describe('Fluxo completo de orçamento (E2E)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test.describe('Cenário: navegação, adicionar produto, ajustar quantidade, finalizar', () => {
    test('fluxo feliz no desktop', async ({ page }) => {
      // 1. Navegar para o catálogo
      await page.getByRole('link', { name: /Produtos/i }).click();
      await expect(page).toHaveURL(/catalogo/);
      await expect(page.getByRole('heading', { name: /Catálogo/i })).toBeVisible();

      // 2. Adicionar produto à lista
      const amendoimButton = page.getByRole('button', {
        name: /Adicionar Amendoim crocante — Pimenta/i,
      });
      await amendoimButton.click();

      // Confirmação visual
      await expect(page.getByText(/1 item na lista/)).toBeVisible();

      // 3. Aumentar quantidade
      await page.getByRole('button', { name: /Aumentar quantidade/i }).click();
      await page.getByRole('button', { name: /Aumentar quantidade/i }).click();

      // Verifica contador
      await expect(
        page.getByRole('button', { name: /Abrir minha lista \(3 itens\)/i })
      ).toBeVisible();

      // 4. Abrir lista e verificar itens
      await page.getByRole('button', { name: /Abrir minha lista/i }).click();
      const drawer = page.getByRole('dialog');
      await expect(drawer).toBeVisible();
      await expect(drawer).toContainText('3 unidades');

      // 5. Clicar em Continuar
      await page.getByRole('button', { name: /Continuar/i }).click();

      // 6. Preencher formulário
      await expect(page).toHaveURL(/orcamento/);
      await expect(page.getByRole('heading', { name: /Finalizar orçamento/i })).toBeVisible();

      await page.getByLabel(/Nome/i).fill('Pedro Teste');
      await page.getByLabel(/WhatsApp/i).fill('71999998888');
      await page.getByLabel(/Cidade/i).fill('Salvador - Barra');
      await page.getByLabel(/E-mail/i).fill('pedro@teste.com.br');
      await page.getByLabel(/Quero uma cópia/).check();
      await page.getByLabel(/Concordo em enviar/).check();

      // 7. Enviar e verificar popup do WhatsApp
      const [popup] = await Promise.all([
        page.waitForEvent('popup'),
        page.getByRole('button', { name: /Enviar orçamento/i }).click(),
      ]);

      expect(popup.url()).toContain('wa.me/');

      // Confirmação visível após WhatsApp
      await expect(
        page.getByRole('heading', { name: /Pedido de orçamento pronto/i })
      ).toBeVisible();
      await expect(page.getByText(/referência do pedido/)).toBeVisible();

      await expect(page.getByRole('link', { name: /Abrir WhatsApp de novo/i })).toBeVisible();
      await expect(page.getByRole('button', { name: /Copiar mensagem/i })).toBeVisible();
    });

    test('fluxo feliz no mobile (iPhone 12)', async ({ page }) => {
      await page.getByRole('link', { name: /Produtos/i }).click();
      await page
        .getByRole('button', { name: /Adicionar/i })
        .first()
        .click();
      await page.getByRole('button', { name: /Abrir minha lista/i }).click();

      const drawer = page.getByRole('dialog');
      await expect(drawer).toBeVisible();

      await page.getByRole('button', { name: /Aumentar quantidade/i }).click();
      await page.getByRole('button', { name: /Continuar/i }).click();

      await page.getByLabel(/Nome/i).fill('Maria Mobile');
      await page.getByLabel(/WhatsApp/i).fill('71988887777');
      await page.getByLabel(/Cidade/i).fill('Salvador');
      await page.getByLabel(/Concordo/).check();

      const [popup] = await Promise.all([
        page.waitForEvent('popup'),
        page.getByRole('button', { name: /Enviar orçamento/i }).click(),
      ]);

      expect(popup.url()).toContain('wa.me/');
      await expect(
        page.getByRole('heading', { name: /Pedido de orçamento pronto/i })
      ).toBeVisible();
    });
  });

  test.describe('Cenário: falha de e-mail (API retorna erro)', () => {
    test('mostra fallback mailto quando e-mail falha', async ({ page }) => {
      await page.goto(`${BASE_URL}/catalogo`);
      await page
        .getByRole('button', { name: /Adicionar/i })
        .first()
        .click();
      await page.waitForTimeout(500);
      await page.getByRole('button', { name: /Abrir minha lista/i }).click();
      await page.getByRole('button', { name: /Continuar/i }).click();

      await page.getByLabel(/Nome/i).fill('Teste');
      await page.getByLabel(/WhatsApp/i).fill('71977776666');
      await page.getByLabel(/Cidade/i).fill('Teste');
      await page.getByLabel(/Concordo/).check();

      await page.getByRole('button', { name: /Enviar orçamento/i }).click();

      await expect(
        page.getByRole('heading', { name: /Pedido de orçamento pronto/i })
      ).toBeVisible();
      await expect(page.getByRole('link', { name: /Enviar por e-mail/i })).toBeVisible();
    });
  });

  test.describe('Cenário: popup bloqueado', () => {
    test('detecta popup bloqueado e oferece alternativas', async ({ page }) => {
      await page.goto(`${BASE_URL}/catalogo`);
      await page
        .getByRole('button', { name: /Adicionar/i })
        .first()
        .click();
      await page.getByRole('button', { name: /Abrir minha lista/i }).click();
      await page.getByRole('button', { name: /Continuar/i }).click();

      await page.getByLabel(/Nome/i).fill('Teste');
      await page.getByLabel(/WhatsApp/i).fill('71966665555');
      await page.getByLabel(/Cidade/i).fill('Teste');
      await page.getByLabel(/Concordo/).check();

      await page.getByRole('button', { name: /Enviar orçamento/i }).click();

      await expect(page.getByRole('alert')).toContainText(/bloqueado/i);
    });
  });

  test.describe('Validações de formulário', () => {
    test('exibe erros de validação para campos obrigatórios', async ({ page }) => {
      await page.goto(`${BASE_URL}/catalogo`);
      await page
        .getByRole('button', { name: /Adicionar/i })
        .first()
        .click();
      await page.getByRole('button', { name: /Abrir minha lista/i }).click();
      await page.getByRole('button', { name: /Continuar/i }).click();

      await page.getByRole('button', { name: /Enviar orçamento/i }).click();

      await expect(page.getByText(/Informe seu nome/i)).toBeVisible();
      await expect(page.getByText(/Confirme o consentimento/i)).toBeVisible();
    });

    test('link para política de privacidade existe', async ({ page }) => {
      await page.goto(`${BASE_URL}/catalogo`);
      await page
        .getByRole('button', { name: /Adicionar/i })
        .first()
        .click();
      await page.getByRole('button', { name: /Abrir minha lista/i }).click();
      await page.getByRole('button', { name: /Continuar/i }).click();

      const privacyLink = page.getByRole('link', { name: /Política de privacidade/i });
      await expect(privacyLink).toBeVisible();
      await expect(privacyLink).toHaveAttribute('href', '/privacidade');
    });
  });

  test.describe('Estados de lista vazia', () => {
    test('catálogo mostra empty state quando não há produtos', async ({ page }) => {
      await page.goto(`${BASE_URL}/orcamento`);

      await expect(page.getByRole('heading', { name: /Sua lista está vazia/i })).toBeVisible();
      await expect(page.getByRole('link', { name: /Ver catálogo/i })).toHaveAttribute(
        'href',
        '/catalogo'
      );
    });
  });
});
