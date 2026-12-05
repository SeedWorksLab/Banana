package com.banana.speech;

import java.io.File;
import java.io.IOException;

final class PrivateFiles {
  static File requireOwned(File root, File candidate) throws IOException {
    File canonicalRoot = root.getCanonicalFile();
    File canonicalFile = candidate.getCanonicalFile();
    if (!canonicalFile.getPath().startsWith(canonicalRoot.getPath() + File.separator)) {
      throw new SecurityException("The file must belong to Banana.");
    }
    return canonicalFile;
  }
}
