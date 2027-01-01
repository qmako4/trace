Pod::Spec.new do |s|
  s.name           = 'PackTextReader'
  s.version        = '0.1.0'
  s.summary        = 'Crops a pack photo and reads it with Apple Vision'
  s.author         = 'Trace'
  s.homepage       = 'https://github.com/qmako4/trace'
  s.license        = 'UNLICENSED'
  s.platforms      = { :ios => '16.4' }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES'
  }

  s.source_files = '**/*.{h,m,swift}'
end
