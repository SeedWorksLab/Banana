package com.banana.speech;

import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;

public final class PrivateFilesTest {
  public static void main(String[] args) throws Exception {
    Path base = Files.createTempDirectory(Path.of("/tmp/opencode"), "banana-private-files-");
    Path real = Files.createDirectories(base.resolve("user/0/com.banana.app"));
    Path alias = base.resolve("data-alias");
    Files.createSymbolicLink(alias, real);
    File cached = real.resolve("cache/base.partial").toFile();
    if (!PrivateFiles.requireOwned(alias.toFile(), cached).equals(cached.getCanonicalFile())) {
      throw new AssertionError("A canonical app file must be accepted under an aliased app root");
    }
    PrivateFiles.requireOwned(real.toFile(), alias.resolve("no_backup/whisper-models/base.bin").toFile());
    assertRejected(real, base.resolve("user/0/com.banana.app-other/model.bin"));
    assertRejected(real, real.resolve("../other-app/model.bin"));
    Files.createSymbolicLink(real.resolve("outside"), base);
    assertRejected(real, real.resolve("outside/model.bin"));
    System.out.println("PASS: private paths, aliased roots, sibling paths, traversal and escaping symlinks");
  }

  private static void assertRejected(Path root, Path file) throws Exception {
    try {
      PrivateFiles.requireOwned(root.toFile(), file.toFile());
      throw new AssertionError("Accepted a file outside Banana: " + file);
    } catch (SecurityException expected) {
      // The boundary must reject aliases that resolve outside the app, not merely trust a path prefix.
    }
  }
}
