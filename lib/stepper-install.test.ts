import { describe, expect, it } from 'vitest';
import { installationPrompt, registryInstallCommands } from './stepper-install';
import { registryUrl, siteConfig } from './site';

describe('distribution instructions', () => {
  it('uses the same explicit registry item for all supported package managers', () => {
    for (const command of Object.values(registryInstallCommands)) {
      expect(command).toContain(registryUrl(siteConfig.registryItem));
      const prompt = installationPrompt(command);
      expect(prompt).toContain(command);
      expect(prompt).toContain(registryUrl('/llms.txt'));
      expect(prompt).toContain('--dry-run');
      expect(prompt).toContain('npm beta is not published');
    }
  });
});
