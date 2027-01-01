import ExpoModulesCore
import UIKit
import Vision

// Camera test only. Both functions run on the phone and never use the network.
public class PackTextReaderModule: Module {
  public func definition() -> ModuleDefinition {
    Name("PackTextReader")

    // Turns the photo upright, cuts out the part inside the on-screen frame
    // and saves it, so every reader gets exactly the same picture.
    // region is [left, top, width, height] as fractions of the photo.
    AsyncFunction("cropPhoto") { (source: URL, target: URL, region: [Double]) in
      guard region.count == 4, let image = UIImage(contentsOfFile: source.path) else {
        throw PhotoUnreadableException()
      }
      let format = UIGraphicsImageRendererFormat()
      format.scale = 1
      format.opaque = true
      let size = CGSize(width: image.size.width * region[2], height: image.size.height * region[3])
      let origin = CGPoint(x: -image.size.width * region[0], y: -image.size.height * region[1])
      let cropped = UIGraphicsImageRenderer(size: size, format: format).jpegData(
        withCompressionQuality: 0.85
      ) { _ in
        image.draw(in: CGRect(origin: origin, size: image.size))
      }
      try cropped.write(to: target, options: .atomic)
    }

    AsyncFunction("readWithVision") { (photo: URL, fast: Bool) -> String in
      guard let image = UIImage(contentsOfFile: photo.path)?.cgImage else {
        throw PhotoUnreadableException()
      }
      let request = VNRecognizeTextRequest()
      request.recognitionLevel = fast ? .fast : .accurate
      request.recognitionLanguages = ["en-US"]
      request.usesLanguageCorrection = true
      try VNImageRequestHandler(cgImage: image, orientation: .up).perform([request])
      return (request.results ?? [])
        .compactMap { $0.topCandidates(1).first?.string }
        .joined(separator: "\n")
    }
  }
}

internal final class PhotoUnreadableException: Exception, @unchecked Sendable {
  override var reason: String {
    "The photo could not be opened"
  }
}
