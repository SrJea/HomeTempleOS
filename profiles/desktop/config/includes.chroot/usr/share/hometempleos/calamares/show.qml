/* HomeTempleOS installer slideshow (Calamares, slideshowAPI 1 and 2) */
import QtQuick 2.0;
import calamares.slideshow 1.0;

Presentation {
    id: presentation
    function nextSlide() { presentation.goToNextSlide(); }
    function onActivate() { timer.running = true; }
    function onLeave() { timer.running = false; }

    Timer {
        id: timer
        interval: 7000
        running: true
        repeat: true
        onTriggered: nextSlide()
    }
    Slide { Image { anchors.fill: parent; source: "slide1.png"; fillMode: Image.PreserveAspectFit; smooth: true } }
    Slide { Image { anchors.fill: parent; source: "slide2.png"; fillMode: Image.PreserveAspectFit; smooth: true } }
    Slide { Image { anchors.fill: parent; source: "slide3.png"; fillMode: Image.PreserveAspectFit; smooth: true } }
    Slide { Image { anchors.fill: parent; source: "slide4.png"; fillMode: Image.PreserveAspectFit; smooth: true } }
    Slide { Image { anchors.fill: parent; source: "slide5.png"; fillMode: Image.PreserveAspectFit; smooth: true } }
}
